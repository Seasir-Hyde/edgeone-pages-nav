import assert from 'node:assert/strict';
import { resolveObjectURL } from 'node:buffer';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { createBlobKV } from '../lib/blob-kv-core.js';
import { validateImport } from '../lib/nav-config.js';
import { createExportFile } from '../lib/nav-export.js';
import { onRequest } from '../lib/nav-worker.js';

// 两个独立页面运行首页脚本和真实 API，共享内存中的 Blob。保留实际的请求和下载文件。
async function site() {
    const store = new Map([['__backup_ts__', String(Date.now())]]);
    const kv = createBlobKV({
        async get(key, {consistency}) {
            assert.equal(consistency, 'strong');
            return store.get(key);
        },
        async list({prefix, consistency}) {
            assert.equal(consistency, 'strong');
            return {blobs: [...store.keys()].filter(key => key.startsWith(prefix)).map(key => ({key}))};
        },
        async set(key, value) { store.set(key, value); },
        async delete(key) { store.delete(key); },
    });
    const env = {CARD_ORDER: kv, ADMIN_PASSWORD: 'test-password', JWT_SECRET: 'x'.repeat(32)};
    const send = (path, init) => onRequest({request: new Request('https://nav.example' + path, init), env});
    const login = await send('/api/login', {method: 'POST', body: JSON.stringify({password: env.ADMIN_PASSWORD})});
    const {token} = await login.json();
    const html = await (await send('/')).text();
    const scriptPath = html.match(/<script defer src="(\/api\/nav-app-[^"]+)"><\/script>/)[1];
    const script = await (await send(scriptPath)).text();

    async function tab() {
        const writes = [], downloads = [], alerts = [];
        const fields = {
            'sections-container': {children: []}, 'links-error': {scrollIntoView() {}},
            'links-error-text': {}, 'retry-links': {}, 'download-draft': {},
            'clear-search-button': {classList: {add() {}}}, 'add-category-container': {classList: {toggle() {}}},
        };
        const client = runInNewContext(script + `
            renderCategories = () => {};
            lakeScene.refreshGlass = () => {};
            ui = {};
            ({ui, categories, loadLinks, saveDataToServer, saveCategory, toggleEditMode,
              retryLoadLinks, downloadLinksDraft, importConfigFile})
        `, {
            history: {}, window: {scrollTo() {}}, matchMedia: () => ({matches: true}), structuredClone, URL, AbortSignal,
            localStorage: {getItem: () => token}, console: {log() {}, error() {}},
            clearTimeout, setTimeout: action => action(),
            NavUI: {validateImport, createExportFile, confirm: async () => true, confirmImport: async () => true,
                alert: message => alerts.push(message)},
            document: {
                addEventListener() {}, getElementById: id => fields[id] ?? {}, querySelectorAll: () => [],
                body: {classList: {toggle() {}, contains: () => false}, appendChild() {}},
                createElement: () => ({
                    click() { downloads.push(resolveObjectURL(this.href)); }, remove() {},
                }),
            },
            async fetch(path, init) {
                const response = await send(path, init);
                if (init.method === 'POST') {
                    writes.push({path, rev: init.headers['X-Nav-Rev'], body: JSON.parse(init.body),
                        status: response.status, result: await response.clone().json()});
                }
                return response;
            },
        });
        assert.equal(await client.loadLinks(), true);
        await client.toggleEditMode();
        return {...client, fields, writes, downloads, alerts};
    }
    return {tab, current: () => JSON.parse(store.get('testUser'))};
}

test('两页新增分类时第二页显示冲突，下载本页草稿后可读取最新版再合并', async () => {
    const {tab, current} = await site();
    const first = await tab(), second = await tab();
    first.ui.categoryDraft = {name: '甲', oldName: null};
    second.ui.categoryDraft = {name: '乙', oldName: null};
    await first.saveCategory();
    await second.saveCategory();
    assert.equal(first.writes[0].status, 200);
    assert.equal(second.writes[0].status, 409);
    assert.equal(second.writes[0].rev, first.writes[0].rev);
    assert.deepEqual(Object.keys(current().categories), ['甲']);
    assert.equal(second.ui.canWriteLinks, false);
    assert.equal(second.fields['download-draft'].hidden, false);
    assert.match(second.fields['links-error-text'].textContent, /冲突.*草稿/);
    second.downloadLinksDraft();
    const draft = JSON.parse(await second.downloads[0].text());
    assert.deepEqual(Object.keys(draft.categories), ['乙']);
    assert.deepEqual(draft.menus, current().menus);
    assert.equal(Object.hasOwn(draft, 'rev'), false);
    await second.retryLoadLinks();
    assert.equal(second.ui.canWriteLinks, true);
    assert.equal(second.fields['download-draft'].hidden, true);
    assert.deepEqual(Object.keys(second.categories), ['甲']);
    const categories = {...second.categories, ...draft.categories};
    assert.equal(await second.saveDataToServer('合并', {categories}), true);
    assert.deepEqual(Object.keys(current().categories), ['甲', '乙']);
});

test('连续保存冻结各次内容，后一个请求使用前一次成功返回的版本', async () => {
    const {tab, current} = await site();
    const page = await tab();
    const categories = {甲: []};
    const first = page.saveDataToServer('首次保存', {categories});
    categories.乙 = [];
    const second = page.saveDataToServer('再次保存', {categories});
    categories.丙 = [];
    assert.deepEqual(await Promise.all([first, second]), [true, true]);
    assert.equal(page.writes[1].rev, page.writes[0].result.rev);
    assert.deepEqual(Object.keys(page.writes[0].body.categories), ['甲']);
    assert.deepEqual(Object.keys(current().categories), ['甲', '乙']);
});

test('冲突停止排队请求，下载的草稿包含后续分类和菜单修改，过期导入也不刷新', async () => {
    const {tab, current} = await site();
    const first = await tab(), second = await tab(), third = await tab();
    await first.saveDataToServer('保存', {categories: {甲: []}});
    const pending = second.saveDataToServer('保存菜单', {menus: []});
    const queued = second.saveDataToServer('保存分类', {categories: {乙: []}});
    assert.deepEqual(await Promise.all([pending, queued]), [false, false]);
    assert.equal(second.writes.length, 1);
    second.downloadLinksDraft();
    assert.deepEqual(JSON.parse(await second.downloads[0].text()), {categories: {乙: []}, menus: []});

    const incoming = {categories: {丙: []}, rev: current().rev};
    await third.importConfigFile(new File([JSON.stringify(incoming)], 'import.json'));
    assert.equal(third.writes[0].status, 409);
    assert.deepEqual(third.alerts, []);
    assert.equal(third.ui.canWriteLinks, false);
    third.downloadLinksDraft();
    assert.deepEqual(JSON.parse(await third.downloads[0].text()).categories, incoming.categories);
    assert.deepEqual(Object.keys(current().categories), ['甲']);
});
