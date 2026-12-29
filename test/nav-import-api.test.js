import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { onRequest } from '../lib/nav-worker.js';

const menus = [{id: 'docs', name: '文档', icon: 'book', children: ['原分类']}];
const original = JSON.stringify({
    categories: {原分类: {isHidden: true, links: [{name: '旧书签', url: 'https://old.example/', isPrivate: true}]}},
    menus,
}, null, 2);
const incoming = {categories: {新分类: [{name: '新书签', url: 'https://new.example/'}]}};
const confirmed = {'X-Confirm-Empty': 'true'};
const isBackup = key => key.startsWith('backup_testUser_');

async function setup({empty = false} = {}) {
    const store = new Map(empty ? [] : [['testUser', original], ['__rev__', '1'], ['__backup_ts__', String(Date.now())]]);
    const kv = {
        get: async key => store.get(key) ?? null,
        put: async (key, value) => { store.set(key, value); },
        delete: async key => store.delete(key),
        list: async ({prefix}) => ({
            keys: [...store.keys()].filter(key => key.startsWith(prefix)).map(name => ({name})), complete: true,
        }),
    };
    const env = {CARD_ORDER: kv, ADMIN_PASSWORD: 'test-password', JWT_SECRET: 'x'.repeat(32)};
    function post(path, data, headers) {
        const request = new Request('https://nav.example/api/' + path, {
            method: 'POST', headers: {'Content-Type': 'application/json', ...headers}, body: JSON.stringify(data),
        });
        return onRequest({request, env});
    }
    const login = await post('login', {password: env.ADMIN_PASSWORD});
    assert.equal(login.status, 200);
    const {token} = await login.json();
    const request = new Request('https://nav.example/api/getLinks', {headers: {Authorization: token}});
    const {rev} = await (await onRequest({request, env})).json();
    assert.ok(rev);
    const send = (data, headers) => post('importData', data, {Authorization: token, 'X-Nav-Rev': rev, ...headers});
    const download = () => post('exportData', {}, {Authorization: token});
    return {store, kv, send, download};
}

test('导入拒绝主题、缺失或错误的分类、无效书签和菜单，即使带有清空确认也不写入', async () => {
    const {store, send} = await setup();
    const before = new Map(store);
    const theme = {type: 'cfile-theme', version: 1, data: {light: {}, dark: {}}};
    for (const data of [
        theme, {...theme, categories: {}}, null, [], {}, {menus}, {categories: null}, {categories: false},
        {categories: []}, {categories: {分类: {}}}, {categories: {分类: [{name: '缺少网址'}]}},
        {categories: {分类: {links: [], isHidden: 'false'}}}, {categories: {['__proto__']: incoming.categories.新分类}},
        {...incoming, menus: [{}]},
    ]) {
        assert.equal((await send(data, confirmed)).status, 422, JSON.stringify(data));
        assert.deepEqual(store, before);
    }
});

test('空配置和只有空分类的配置需要单独确认，文件内容不能代替确认', async () => {
    const {store, send} = await setup();
    const before = new Map(store);
    for (const data of [
        {categories: {}}, {categories: {}, confirmEmpty: true},
        {categories: {分类: {links: []}}}, {categories: {旧分类: []}},
    ]) {
        const response = await send(data);
        assert.equal(response.status, 422);
        assert.equal((await response.json()).error, 'EMPTY_CONFIRMATION_REQUIRED');
        assert.deepEqual(store, before);
    }
    const response = await send({categories: {}}, confirmed);
    assert.equal(response.status, 200);
    const {rev} = await response.json();
    assert.ok(rev);
    assert.deepEqual(JSON.parse(store.get('testUser')), {categories: {}, menus, rev});
    assert.equal(store.get([...store.keys()].find(isBackup)), original);
});

test('导入不受十分钟节流限制，等原文备份完成才覆盖，兼容数组分类并保留原菜单', async () => {
    const {kv, store, send} = await setup();
    const writes = [];
    kv.put = async (key, value) => {
        if (isBackup(key)) await setImmediate();
        writes.push(key);
        store.set(key, value);
    };
    const response = await send(incoming);
    assert.equal(response.status, 200);
    const backup = writes.find(isBackup);
    assert.equal(store.get(backup), original);
    assert.ok(writes.indexOf(backup) < writes.indexOf('testUser'));
    const saved = JSON.parse(store.get('testUser'));
    assert.deepEqual(saved.menus, menus);
    assert.equal(saved.categories.新分类.links[0].url, 'https://new.example/');
    assert.notEqual(store.get('__rev__'), '1');
});

test('连续导入各自备份覆盖前的配置，历史备份只保留最近十份', async () => {
    const {store, send} = await setup();
    const prefix = 'backup_testUser_2000-01-01T00-00-0';
    for (let i = 0; i < 10; i++) store.set(prefix + i, '旧备份');
    const first = await send(incoming);
    assert.equal(first.status, 200);
    const {rev} = await first.json();
    const previous = store.get('testUser');
    assert.equal((await send({...incoming, menus: []}, {'X-Nav-Rev': rev})).status, 200);
    const backups = [...store.keys()].filter(isBackup).map(key => store.get(key));
    assert.equal(backups.length, 10);
    assert.ok(backups.includes(original));
    assert.ok(backups.includes(previous));
    assert.equal(store.has(prefix + 0), false);
    assert.equal(store.has(prefix + 1), false);
});

test('读取原配置或写入备份失败时终止导入，保留原数据和版本', async t => {
    t.mock.method(console, 'error', () => {});
    const {kv, store, send} = await setup();
    const before = new Map(store);
    const get = kv.get;
    kv.get = async key => {
        if (key === 'testUser') throw new Error('模拟读取失败');
        return get(key);
    };
    const failedRead = await send({...incoming, menus: []});
    assert.equal(failedRead.status, 500);
    assert.equal((await failedRead.json()).error, 'BACKUP_FAILED');
    assert.deepEqual(store, before);

    kv.get = get;
    kv.put = async (key, value) => {
        if (isBackup(key)) throw new Error('模拟备份失败');
        store.set(key, value);
    };
    const response = await send(incoming);
    assert.equal(response.status, 500);
    assert.equal((await response.json()).error, 'BACKUP_FAILED');
    assert.deepEqual(store, before);
});

test('首次导入无需备份，可显式导入空菜单', async () => {
    const {store, send} = await setup({empty: true});
    assert.equal((await send({...incoming, menus: []})).status, 200);
    assert.deepEqual(JSON.parse(store.get('testUser')).menus, []);
    assert.equal([...store.keys()].some(isBackup), false);
});

test('从未保存过配置时，导出结果明确包含空分类，可以经确认后导入', async () => {
    const {store, send, download} = await setup({empty: true});
    const data = await (await download()).json();
    assert.deepEqual(data, {categories: {}});
    assert.equal((await send(data, confirmed)).status, 200);
    assert.equal([...store.keys()].some(isBackup), false);
});
