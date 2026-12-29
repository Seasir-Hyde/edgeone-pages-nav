import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { transformSync } from 'esbuild';
import * as Vue from 'vue';
import * as config from '../lib/nav-config.js';
import { navigationScript } from '../lib/nav-interactions.js';

const source = readFileSync(new URL('../ui/main.js', import.meta.url), 'utf8');
const {code} = transformSync(source, {format: 'cjs'});
const link = {name: '示例', url: 'https://example.org/', isPrivate: true};
const incoming = {categories: {旧分类: [link], 隐藏: {isHidden: true, links: [link]}}};

// 运行实际的选文件、校验和预览流程，替换文件选择器、弹窗和网络。
function page(answers = [], response = Response.json({success: true, rev: 'rev-2'})) {
    const events = [], dialogs = [], requests = [];
    const input = {files: [], click: () => events.push('选文件')};
    const ElMessageBox = {
        async confirm(message, title, options) {
            const text = typeof message === 'string' ? message : message.children.map(node => node.children).join('');
            dialogs.push({title, text, button: options.confirmButtonText, autofocus: options.autofocus});
            if (!answers.shift()) throw new Error('取消');
        },
    };
    const modules = {vue: Vue, './elements.js': {ElMessageBox}, '../lib/nav-config.js': config};
    const module = {};
    runInNewContext(code, {module, require: name => modules[name]});
    const open = runInNewContext(navigationScript + '\nimportData', {
        NavUI: module.exports, history: {}, matchMedia: () => ({}), ui: {canWriteLinks: true}, linksRequest: 1,
        isLoggedIn: true, confirmedLinks: {rev: 'rev-1', categories: {}, menus: []},
        document: {getElementById: id => id === 'import-file-input' ? input : null, querySelectorAll: () => []},
        validateTokenOrRedirect: async () => true,
        getAllLinks: () => Array(320).fill(link),
        parseBookmarks: html => html === '<DL></DL>' ? null : incoming,
        customAlert: message => events.push(message),
        location: {reload: () => events.push('刷新')},
        fetchWithAuth: async (url, init) => {
            requests.push({url, ...init});
            return response;
        },
    });
    async function select(data, name = '配置.json') {
        open();
        input.files = [new File([typeof data === 'string' ? data : JSON.stringify(data)], name)];
        await input.onchange();
        assert.equal(input.disabled, false);
    }
    return {open, select, events, dialogs, requests};
}

test('直接打开文件选择器，取消选文件、误选主题或无效配置均不确认和提交', async () => {
    const {open, select, events, dialogs, requests} = page();
    open();
    assert.deepEqual(events, ['选文件']);
    await select({type: 'cfile-theme', data: {light: {}}});
    assert.match(events.at(-1), /导入主题/);
    for (const data of [{}, {categories: null}, {categories: {分类: {links: false}}}, {...incoming, menus: [{}]}]) {
        await select(data);
        await select(data, '备份.txt');
    }
    await select('{');
    await select('<DL></DL>', '空书签.html');
    assert.deepEqual(dialogs, []);
    assert.deepEqual(requests, []);
});

test('预览包含旧版分类、隐藏分类和私密书签，取消后可重新选择同一文件', async () => {
    const {select, dialogs, requests, events} = page([false, true]);
    await select(incoming);
    assert.match(dialogs[0].text, /配置\.json.*现有 320 条书签，将替换为 2 条.*保留现有菜单/);
    assert.equal(requests.length, 0);
    await select(incoming);
    assert.equal(requests.length, 1);
    assert.equal(requests[0].url, '/api/importData');
    assert.equal(requests[0].method, 'POST');
    assert.equal(requests[0].headers['X-Nav-Rev'], 'rev-1');
    assert.deepEqual(JSON.parse(requests[0].body), incoming);
    assert.equal(requests[0].headers['X-Confirm-Empty'], undefined);
    assert.equal(events.at(-1), '刷新');
});

test('空配置在预览后还需确认清空，取消第二步不会写入', async () => {
    const {select, dialogs, requests} = page([true, false, true, true]);
    const empty = {categories: {空分类: []}, menus: [], confirmEmpty: true};
    await select(empty, '备份.txt');
    assert.match(dialogs[0].text, /替换为 0 条.*菜单.*清空/);
    assert.equal(dialogs[1].button, '确认清空');
    assert.equal(dialogs[1].autofocus, false);
    assert.equal(requests.length, 0);
    await select(empty, '备份.txt');
    assert.equal(requests.length, 1);
    assert.equal(requests[0].headers['X-Confirm-Empty'], 'true');
});

test('HTML 解析后同样预览，备份失败时明确告知用户并保留页面', async () => {
    const {select, dialogs, requests, events} = page([true], Response.json({error: 'BACKUP_FAILED'}, {status: 500}));
    await select('  <!DOCTYPE NETSCAPE-Bookmark-file-1>...', '书签.htm');
    assert.equal(dialogs[0].button, '确认替换');
    assert.deepEqual(JSON.parse(requests[0].body), incoming);
    assert.match(events.at(-1), /备份失败.*未更改/);
});
