import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { defaultMenus } from '../lib/nav-menus.js';
import { onRequest } from '../lib/nav-worker.js';

const original = JSON.stringify({categories: {旧分类: [
    {name: '公开', url: 'https://public.example/'},
    {name: '私密', url: 'https://private.example/', isPrivate: true},
]}});

async function setup(t, sharedStore) {
    t.mock.method(console, 'error', () => {});
    const store = sharedStore ?? new Map([['testUser', original], ['__rev__', '1'], ['__backup_ts__', String(Date.now())]]);
    const kv = {
        async get(key) {
            if (key === 'testUser' && kv.unavailable) throw new Error('模拟存储读取异常');
            return store.get(key) ?? null;
        },
        put: async (key, value) => store.set(key, value),
        delete: async key => store.delete(key),
        list: async ({prefix}) => ({
            keys: [...store.keys()].filter(key => key.startsWith(prefix)).map(name => ({name})), complete: true,
        }),
    };
    const env = {CARD_ORDER: kv, ADMIN_PASSWORD: 'test-password', JWT_SECRET: 'x'.repeat(32)};
    function send(path, headers, data) {
        const request = new Request('https://nav.example' + path, {
            method: data === undefined ? 'GET' : 'POST',
            headers: {'Content-Type': 'application/json', ...headers},
            body: JSON.stringify(data),
        });
        return onRequest({request, env});
    }
    const login = await send('/api/login', {}, {password: env.ADMIN_PASSWORD});
    assert.equal(login.status, 200);
    const {token} = await login.json();
    const refreshToken = login.headers.get('Set-Cookie').match(/refreshToken=([^;]+)/)[1];
    const read = () => send('/api/getLinks', {Authorization: token});
    const write = path => (data, rev) => send(path, {
        Authorization: token, ...(rev === undefined ? {} : {'X-Nav-Rev': rev}),
    }, data);
    return {store, kv, send, read, save: write('/api/saveData'), importData: write('/api/importData'), refreshToken};
}

async function expectError(response, status, error) {
    assert.equal(response.status, status);
    assert.equal(response.headers.get('Cache-Control'), 'no-store');
    assert.deepEqual(await response.json(), {error});
}

test('从未创建过书签时可正常读取空库并首次保存，显式空菜单不会被替换', async t => {
    const {store, read, save} = await setup(t);
    store.delete('testUser');
    const first = await read();
    assert.equal(first.status, 200);
    assert.equal(first.headers.get('X-Nav-Scope'), 'full');
    const {categories, rev} = await first.json();
    assert.deepEqual(categories, {});
    assert.ok(rev);
    assert.equal(store.has('testUser'), false);
    assert.equal((await save({categories: {}, menus: []}, rev)).status, 200);
    await expectError(await save({categories: {过期: []}}, rev), 409, 'REV_CONFLICT');
    assert.deepEqual((await (await read()).json()).menus, []);
});

test('两个标签页新增不同分类，过期保存、菜单修改和导入均不能覆盖先提交的版本', async t => {
    const {store, read, save, importData} = await setup(t);
    const first = await (await read()).json();
    const second = await (await read()).json();
    assert.ok(first.rev);
    assert.equal(first.rev, second.rev);
    // 缓存失效标记可以独立变化，不能充当本次读取的版本。
    store.set('__rev__', 'cache-only');
    assert.equal((await (await read()).json()).rev, first.rev);
    const saved = await save({categories: {...first.categories, 甲: []}}, first.rev);
    assert.equal(saved.status, 200);
    const {success, rev} = await saved.json();
    assert.equal(success, true);
    assert.ok(rev);
    assert.notEqual(rev, first.rev);
    assert.equal(JSON.parse(store.get('testUser')).rev, rev);

    const before = new Map(store);
    const draft = {categories: {...second.categories, 乙: []}, rev};
    await expectError(await save(draft, second.rev), 409, 'REV_CONFLICT');
    await expectError(await save({menus: []}, second.rev), 409, 'REV_CONFLICT');
    await expectError(await importData(draft, second.rev), 409, 'REV_CONFLICT');
    assert.deepEqual(store, before);
    const latest = await (await read()).json();
    assert.equal(latest.rev, rev);
    assert.deepEqual(Object.keys(latest.categories), ['旧分类', '甲']);
    assert.equal((await save({menus: []}, latest.rev)).status, 200);
    const afterMenu = await (await read()).json();
    assert.notEqual(afterMenu.rev, rev);
    assert.deepEqual(afterMenu.categories, latest.categories);
    assert.deepEqual(afterMenu.menus, []);
});

test('版本必须来自请求头，保存内容和导入文件中的 rev 不能代替它', async t => {
    const {store, read, save, importData} = await setup(t);
    const data = await (await read()).json();
    const before = new Map(store);
    for (const write of [save, importData]) {
        await expectError(await write(data), 428, 'REV_REQUIRED');
    }
    assert.deepEqual(store, before);
});

test('无法确认写入标记时停止提交并清理自己的标记', async t => {
    const {store, kv, read, save} = await setup(t);
    const {rev} = await (await read()).json();
    const before = new Map(store);
    const list = kv.list;
    kv.list = async options => ({...await list(options), complete: false});
    await expectError(await save({menus: []}, rev), 503, 'SAVE_FAILED');
    assert.deepEqual(store, before);
    kv.list = async () => ({keys: [], complete: true});
    await expectError(await save({menus: []}, rev), 503, 'SAVE_FAILED');
    assert.deepEqual(store, before);
});

test('两个独立存储适配器并发保存和导入同一版本时只有一个请求能提交', async t => {
    const first = await setup(t);
    const second = await setup(t, first.store);
    const {rev} = await (await first.read()).json();
    const writes = [];
    // 让写入跨过一次事件循环，暴露仅在 put 前读取版本的竞态。
    first.kv.put = second.kv.put = async (key, value) => {
        if (key === 'testUser') {
            await setImmediate();
            writes.push(value);
        }
        first.store.set(key, value);
    };
    const responses = await Promise.all([
        first.save({menus: []}, rev),
        second.importData({categories: {导入: [{name: '新书签', url: 'https://new.example/'}]}}, rev),
    ]);
    assert.deepEqual(responses.map(r => r.status).sort(), [200, 409]);
    assert.deepEqual(writes, [first.store.get('testUser')]);
    const result = await responses.find(r => r.ok).json();
    const current = await (await first.read()).json();
    assert.equal(current.rev, result.rev);
    assert.notEqual(current.rev, rev);
    assert.deepEqual(Object.keys(current.categories), responses[0].ok ? ['旧分类'] : ['导入']);
    assert.deepEqual(current.menus, responses[0].ok ? [] : defaultMenus);
    assert.equal([...first.store.keys()].some(key => key.startsWith('__nav_write_')), false);
});

test('写入可见但 SDK 仍在重试时，新版本的请求也不能进入提交阶段', async t => {
    const {kv, store, read, save} = await setup(t);
    const {rev} = await (await read()).json();
    const put = kv.put;
    let visible, release;
    const written = new Promise(resolve => { visible = resolve; });
    const retry = new Promise(resolve => { release = resolve; });
    kv.put = async (key, value) => {
        await put(key, value);
        if (key === 'testUser') {
            kv.put = put;
            visible();
            await retry;
            await put(key, value);
        }
    };
    const first = save({categories: {甲: []}}, rev);
    await written;
    const latest = await (await read()).json();
    assert.notEqual(latest.rev, rev);
    try {
        await expectError(await save({categories: {乙: []}}, latest.rev), 409, 'WRITE_BUSY');
    } finally {
        release();
    }
    assert.equal((await first).status, 200);
    assert.deepEqual(Object.keys(JSON.parse(store.get('testUser')).categories), ['甲']);
    assert.equal((await save({categories: {甲: [], 乙: []}}, latest.rev)).status, 200);
});

test('丢失写入响应时以强读确认结果，无法确认则保留保护标记并拒绝后续覆盖', async t => {
    const {kv, store, read, save} = await setup(t);
    const {rev} = await (await read()).json();
    const put = kv.put;
    kv.put = async (key, value) => {
        await put(key, value);
        if (key === 'testUser') throw new Error('响应丢失');
    };
    const response = await save({categories: {甲: []}}, rev);
    assert.equal(response.status, 200);
    const {rev: next} = await response.json();
    assert.equal((await (await read()).json()).rev, next);
    const saved = store.get('testUser');
    kv.put = async (key, value) => {
        if (key === 'testUser') throw new Error('提交结果未知');
        await put(key, value);
    };
    await expectError(await save({categories: {乙: []}}, next), 503, 'WRITE_UNCERTAIN');
    kv.put = put;
    await expectError(await save({menus: []}, next), 409, 'WRITE_BUSY');
    assert.equal(store.get('testUser'), saved);
    assert.equal([...store.keys()].filter(key => key.startsWith('__nav_write_')).length, 1);
});

test('携带无效令牌或刷新令牌时不能把访客数据当成完整数据返回', async t => {
    const {send, refreshToken} = await setup(t);
    for (const [token, status] of [['invalid', 401], [refreshToken, 403]]) {
        const response = await send('/api/getLinks', {Authorization: 'Bearer ' + token});
        assert.equal(response.status, status);
        assert.equal(Object.hasOwn(await response.json(), 'categories'), false);
    }
});

test('存储异常时管理员和访客都收到 503 且不能覆盖保存，恢复后旧版书签及隐私过滤仍有效', async t => {
    const {store, kv, send, read, save} = await setup(t);
    const {rev} = await (await read()).json();
    const before = new Map(store);
    kv.unavailable = true;
    await expectError(await read(), 503, 'STORAGE_UNAVAILABLE');
    await expectError(await send('/api/getLinks'), 503, 'STORAGE_UNAVAILABLE');
    await expectError(await save({categories: {}}, rev), 503, 'STORAGE_UNAVAILABLE');
    assert.deepEqual(store, before);

    kv.unavailable = false;
    const response = await read();
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('X-Nav-Scope'), 'full');
    const {categories, menus} = await response.json();
    assert.deepEqual(menus, defaultMenus);
    assert.deepEqual(categories.旧分类.links.map(link => link.name), ['公开', '私密']);
    const guest = await send('/api/getLinks');
    assert.equal(guest.headers.get('X-Nav-Scope'), 'public');
    const publicData = await guest.json();
    assert.equal(Object.hasOwn(publicData, 'rev'), false);
    assert.deepEqual(publicData.categories.旧分类.links.map(link => link.name), ['公开']);
    assert.equal((await save({menus: []}, rev)).status, 200);
    assert.equal((await (await read()).json()).categories.旧分类.links.length, 2);
});

test('坏 JSON、缺失分类、错误书签或菜单均报告数据损坏，保存和导入都不能覆盖原文', async t => {
    const {store, send, read, save, importData} = await setup(t);
    const {rev} = await (await read()).json();
    for (const raw of [
        '', '{', 'null', '[]', '{}', '{"categories":null}', '{"categories":[]}',
        '{"categories":{"分类":{}}}', '{"categories":{"分类":[null]}}', '{"categories":{},"menus":[{}]}',
    ]) {
        store.set('testUser', raw);
        const before = new Map(store);
        await expectError(await read(), 500, 'DATA_CORRUPT');
        await expectError(await send('/api/getLinks'), 500, 'DATA_CORRUPT');
        await expectError(await save({categories: {}}, rev), 500, 'DATA_CORRUPT');
        await expectError(await save({menus: []}, rev), 500, 'DATA_CORRUPT');
        await expectError(await importData(JSON.parse(original), rev), 500, 'DATA_CORRUPT');
        assert.deepEqual(store, before);
    }
});

test('首页读取故障不会复用空库的 ETag，也不缓存带错误提示和重试入口的页面', async t => {
    const {store, kv, send} = await setup(t);
    store.delete('testUser');
    const etag = (await send('/')).headers.get('ETag');
    assert.ok(etag);
    store.set('testUser', '{');
    for (const [error, status] of [['STORAGE_UNAVAILABLE', 503], ['DATA_CORRUPT', 500]]) {
        kv.unavailable = error === 'STORAGE_UNAVAILABLE';
        const page = await send('/', {'If-None-Match': etag});
        assert.equal(page.status, status);
        assert.equal(page.headers.get('Cache-Control'), 'no-store');
        assert.match(page.headers.get('Content-Type'), /^text\/html/);
        const html = await page.text();
        const bootstrap = html.match(/window\.__NAV_BOOTSTRAP__\s*=\s*(\{.*?\});/);
        assert.ok(bootstrap);
        assert.deepEqual(JSON.parse(bootstrap[1]), {error});
        assert.ok(/<button\b[^>]*\bid="retry-links"/.test(html));
    }
});
