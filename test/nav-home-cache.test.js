import assert from 'node:assert/strict';
import test from 'node:test';

function stages(response) {
    const timing = response.headers.get('Server-Timing');
    assert.ok(timing);
    return timing.split(/,\s*/).map(metric => {
        assert.match(metric, /^[a-z-]+;dur=\d+(\.\d+)?$/);
        return metric.split(';')[0];
    });
}

function installCache(t) {
    const cache = new Map();
    const original = Object.getOwnPropertyDescriptor(globalThis, 'caches');
    t.after(() => {
        if (original) Object.defineProperty(globalThis, 'caches', original);
        else delete globalThis.caches;
    });
    globalThis.caches = {default: {
        async match(key) { return cache.get(key.url)?.clone(); },
        async put(key, response) { cache.set(key.url, response); },
    }};
    return cache;
}

test('首页每次请求独立计时，书签转为私密后旧 ETag 和边缘缓存均失效', async t => {
    const cache = installCache(t);
    // Worker 在模块初始化时读取 caches.default。
    const {onRequest} = await import('../lib/nav-worker.js?home-cache');
    const link = {name: '示例', url: 'https://once-public.example/'};
    let raw = JSON.stringify({categories: {分类: [link]}});
    const env = {
        CARD_ORDER: {async get(key) { return key === 'testUser' ? raw : null; }},
        ADMIN_PASSWORD: 'test-password', JWT_SECRET: 'x'.repeat(32),
    };
    async function page(path, etag) {
        const headers = etag ? {'If-None-Match': etag} : {};
        const request = new Request('https://nav.example' + path, {headers});
        const pending = [];
        const response = await onRequest({request, env, waitUntil: job => pending.push(job)});
        await Promise.all(pending);
        return response;
    }

    const measured = ['read', 'filter', 'html', 'etag'];
    const first = await page('/');
    assert.equal(first.status, 200);
    assert.ok((await first.text()).includes(link.url));
    assert.deepEqual(stages(first), [...measured, 'cache-miss']);
    assert.equal(cache.size, 1);
    assert.equal([...cache.values()][0].headers.has('Server-Timing'), false);
    const etag = first.headers.get('ETag');
    assert.ok(etag);

    const hit = await page('/index.html');
    assert.deepEqual(stages(hit), [...measured, 'cache-hit']);
    assert.equal(hit.headers.get('Cache-Control'), 'no-cache');
    assert.equal(hit.headers.get('ETag'), etag);
    const unchanged = await page('/', etag);
    assert.equal(unchanged.status, 304);
    assert.deepEqual(stages(unchanged), measured);

    // 即使没有更新版本号，旧验证器也不能让浏览器继续使用公开内容。
    raw = JSON.stringify({categories: {分类: [{...link, isPrivate: true}]}});
    const changed = await page('/', etag);
    assert.equal(changed.status, 200);
    assert.equal(changed.headers.get('Cache-Control'), 'no-cache');
    assert.notEqual(changed.headers.get('ETag'), etag);
    assert.deepEqual(stages(changed), [...measured, 'cache-miss']);
    assert.equal((await changed.text()).includes(link.url), false);
    assert.equal((await (await page('/index.html')).text()).includes(link.url), false);

    raw = '{';
    const broken = await page('/', etag);
    assert.equal(broken.status, 500);
    assert.equal(broken.headers.get('Cache-Control'), 'no-store');
    assert.equal(broken.headers.has('ETag'), false);
    assert.deepEqual(stages(broken), ['read', 'filter', 'html']);
    assert.equal(cache.size, 2);
});

test('另一实例将书签转为私密后，旧版本标记写入失败也不会让访客接口返回旧公开内容', async t => {
    installCache(t);
    t.mock.method(console, 'warn', () => {});
    const reader = await import('../lib/nav-worker.js?reader');
    const writer = await import('../lib/nav-worker.js?writer');
    const link = {name: '仅自己可见', url: 'https://once-public.example/'};
    const store = new Map([
        ['testUser', JSON.stringify({categories: {分类: [link]}})],
        ['__rev__', 'old'], ['__backup_ts__', String(Date.now())],
    ]);
    const kv = {
        async get(key) { return store.get(key) ?? null; },
        async put(key, value) {
            if (key === '__rev__') throw new Error('模拟旧版本标记写入失败');
            store.set(key, value);
        },
        async delete(key) { store.delete(key); },
        async list({prefix}) {
            const keys = [...store.keys()].filter(key => key.startsWith(prefix)).map(name => ({name}));
            return {keys, complete: true};
        },
    };
    const env = {CARD_ORDER: kv, ADMIN_PASSWORD: 'test-password', JWT_SECRET: 'x'.repeat(32)};
    function send(worker, path, headers, data) {
        const request = new Request('https://nav.example/api/' + path, {
            method: data ? 'POST' : 'GET', headers, body: JSON.stringify(data),
        });
        return worker.onRequest({request, env});
    }
    const first = await send(reader, 'getLinks');
    assert.ok((await first.text()).includes(link.url));
    const {token} = await (await send(writer, 'login', {}, {password: env.ADMIN_PASSWORD})).json();
    const {rev} = await (await send(writer, 'getLinks', {Authorization: token})).json();
    const saved = await send(writer, 'saveData', {Authorization: token, 'X-Nav-Rev': rev}, {
        categories: {分类: [{...link, isPrivate: true}]},
    });
    assert.equal(saved.status, 200);
    assert.equal(store.get('__rev__'), 'old');
    const guest = await send(reader, 'getLinks');
    assert.equal(guest.status, 200);
    assert.equal(guest.headers.get('Cache-Control'), 'no-store');
    assert.equal(guest.headers.get('X-Nav-Scope'), 'public');
    const data = await guest.json();
    assert.deepEqual(data.categories, {});
    assert.equal(Object.hasOwn(data, 'rev'), false);
    assert.equal(JSON.stringify(data).includes(link.url), false);
});
