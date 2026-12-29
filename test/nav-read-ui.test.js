import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { runInNewContext } from 'node:vm';
import { validateImport } from '../lib/nav-config.js';
import { onRequest } from '../lib/nav-worker.js';

const guest = {categories: {公开: {links: [{name: '公开', url: 'https://public.example/'}]}}, menus: []};
const full = {
    categories: {...guest.categories, 隐藏: {isHidden: true, links: [{name: '私密', url: 'https://private.example/', isPrivate: true}]}},
    menus: [{id: 'links', name: '书签', icon: 'book', children: ['公开', '隐藏']}],
};
const response = (data = full, scope = 'full') => Response.json(scope === 'full' ? {rev: 'rev-1', ...data} : data,
    {headers: {'X-Nav-Scope': scope}});
const unavailable = () => Response.json({error: 'STORAGE_UNAVAILABLE'}, {status: 503});

// 执行首页真实的登录、读取及写入逻辑，只替换卡片绘制和网络。
const env = {CARD_ORDER: {get: async () => null}, ADMIN_PASSWORD: 'test-password', JWT_SECRET: 'x'.repeat(32)};
const html = await (await onRequest({request: new Request('https://nav.example/'), env})).text();
const scriptPath = html.match(/<script defer src="(\/api\/nav-app-[^"]+)"><\/script>/)[1];
const script = await (await onRequest({request: new Request('https://nav.example' + scriptPath), env})).text();

function page(bootstrap, token = 'Bearer test') {
    const requests = [], replies = [];
    const fields = {
        'links-error': {hidden: true, scrollIntoView() {}}, 'links-error-text': {}, 'retry-links': {},
        'sections-container': {children: [], classList: {toggle() {}}},
        'search-input': {value: ''}, 'nav-message': {hidden: true},
        'clear-search-button': {classList: {add() {}}}, 'add-category-container': {classList: {toggle() {}}},
        'import-file-input': {click: assert.fail},
    };
    const client = runInNewContext(script + `
        ui = {canWriteLinks: false};
        renderCategories = () => { sections.children = Object.keys(categories); };
        lakeScene.refreshGlass = () => {};
        pullThemeFromKv = () => {};
        ({ui, loadLinks, checkLoginStatusAndLoad, toggleEditMode, saveDataToServer, importData, filterBookmarks,
          categories, snapshot: () => structuredClone({categories, menus: sidebarMenus})})
    `, {
        window: {__NAV_BOOTSTRAP__: bootstrap}, history: {}, matchMedia: () => ({matches: true}),
        document: {
            getElementById: id => fields[id] ?? {}, addEventListener() {},
            body: {classList: {toggle() {}, contains: () => false}},
        },
        NavUI: {validateImport, alert: assert.fail}, localStorage: {
            getItem: () => token, setItem: (_, value) => { token = value; }, removeItem: () => { token = null; },
        },
        structuredClone, clearTimeout, console: {error() {}, log() {}},
        fetch(url) { requests.push(url); return replies.shift(); },
    });
    return {...client, requests, replies, error: fields['links-error'], text: fields['links-error-text'],
        retry: fields['retry-links'], message: fields['nav-message']};
}

test('首屏故障时不显示首次使用提示，访客重试只恢复浏览', async () => {
    const p = page({error: 'DATA_CORRUPT'}, null);
    await p.loadLinks();
    p.filterBookmarks();
    assert.equal(p.message.hidden, true);
    assert.equal(p.error.hidden, false);
    assert.match(p.text.textContent, /损坏/);
    p.replies.push(response(guest, 'public'));
    assert.equal(await p.loadLinks(), true);
    assert.deepEqual(p.snapshot(), guest);
    assert.equal(p.error.hidden, true);
    assert.equal(p.ui.canWriteLinks, false);
});

test('登录校验和读取暂时失败时显示公开首屏，只有完整响应能解锁编辑、保存和导入', async () => {
    const p = page(guest);
    p.replies.push(unavailable(), unavailable());
    await p.checkLoginStatusAndLoad();
    assert.deepEqual(p.snapshot(), guest);
    assert.equal(p.error.hidden, false);
    p.replies.push(response());
    assert.equal(await p.loadLinks(), true);
    assert.equal(p.ui.loggedIn, true);
    assert.equal(p.ui.canWriteLinks, true);
    await p.toggleEditMode();
    assert.equal(p.ui.editing, true);

    for (const failed of [unavailable(), new Response('{'), response(guest, 'public'), response({...guest, rev: ''}),
        response({categories: {}}), response({...guest, menus: [{}]}), response({...guest, categories: {坏: {}}})]) {
        p.replies.push(failed);
        assert.equal(await p.loadLinks(), false);
        assert.deepEqual(p.snapshot(), full);
        assert.equal(p.error.hidden, false);
        assert.equal(p.ui.canWriteLinks, false);
        await p.toggleEditMode();
        assert.equal(p.ui.editing, false);
        p.importData();
        assert.equal(await p.saveDataToServer('保存', guest), false);
    }
    assert.ok(p.requests.every(url => url === '/api/getLinks' || url === '/api/validateToken'));
    p.replies.push(response(), Response.json({success: true, rev: 'rev-2'}));
    await p.loadLinks();
    assert.equal(p.error.hidden, true);
    assert.equal(await p.saveDataToServer('保存', {menus: []}), true);
});

test('重试完成前禁止写入，较早发出的请求不能覆盖新一轮读取状态', async () => {
    const p = page();
    let finish;
    p.replies.push(response(), new Promise(resolve => { finish = resolve; }), unavailable());
    await p.loadLinks();
    const pending = p.loadLinks();
    assert.equal(p.retry.disabled, true);
    assert.equal(await p.saveDataToServer('保存', guest), false);
    await p.loadLinks();
    finish(response(guest));
    await pending;
    assert.deepEqual(p.snapshot(), full);
    assert.equal(p.retry.disabled, false);
    assert.equal(p.error.hidden, false);
    assert.equal(p.ui.canWriteLinks, false);
});

test('保存期间退出编辑后发生读取错误，撤回未提交的分类变更并保留已保存的菜单', async () => {
    const p = page();
    p.replies.push(response(), Response.json({success: true, rev: 'rev-2'}), unavailable());
    await p.loadLinks();
    await p.toggleEditMode();
    await p.saveDataToServer('保存菜单', {menus: []});
    delete p.categories.隐藏;
    const pending = p.saveDataToServer('保存分类', {categories: p.categories});
    await p.toggleEditMode();
    assert.equal(await pending, false);
    assert.deepEqual(p.snapshot(), {...full, menus: []});
    assert.equal(p.ui.canWriteLinks, false);
    assert.equal(p.error.hidden, false);
});

test('读取时会话续期暂时失败，保留完整画面并允许原会话重试', async () => {
    const p = page();
    p.replies.push(response(), new Response(null, {status: 401}), unavailable(), response());
    await p.loadLinks();
    assert.equal(await p.loadLinks(), false);
    assert.equal(p.requests.at(-1), '/api/refreshToken');
    assert.equal(p.ui.canWriteLinks, false);
    assert.deepEqual(p.snapshot(), full);
    assert.equal(await p.loadLinks(), true);
    assert.equal(p.ui.canWriteLinks, true);
});

test('会话续期期间出现读故障，禁止重发在途保存或继续提交排队的修改', async () => {
    const p = page();
    let finish;
    p.replies.push(response(), new Response(null, {status: 401}), new Promise(resolve => { finish = resolve; }), unavailable());
    await p.loadLinks();
    const first = p.saveDataToServer('保存分类', guest);
    const second = p.saveDataToServer('保存菜单', {menus: []});
    await setImmediate();
    assert.equal(p.requests.at(-1), '/api/refreshToken');
    assert.equal(await p.loadLinks(), false);
    finish(Response.json({accessToken: 'Bearer new'}));
    assert.deepEqual(await Promise.all([first, second]), [false, false]);
    assert.equal(p.requests.filter(url => url === '/api/saveData').length, 1);
    assert.deepEqual(p.snapshot(), full);
    assert.equal(p.ui.canWriteLinks, false);
});
