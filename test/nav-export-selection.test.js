import assert from 'node:assert/strict';
import { resolveObjectURL } from 'node:buffer';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { transformSync } from 'esbuild';
import * as Vue from 'vue';
import { compileScript, parse } from 'vue/compiler-sfc';
import * as navExport from '../lib/nav-export.js';
import { navigationScript } from '../lib/nav-interactions.js';

// 使用构建时的 Vue 编译器加载真实组件，只替换弹窗和浏览器宿主。
function loadModule(source, imports = {}) {
    const module = {};
    const modules = {vue: Vue, '../lib/nav-export.js': navExport, ...imports};
    const {code} = transformSync(source, {format: 'cjs'});
    runInNewContext(code, {module, require: name => modules[name]});
    return module.exports;
}

const {descriptor} = parse(readFileSync(new URL('../ui/ExportOptions.vue', import.meta.url), 'utf8'));
const options = loadModule(compileScript(descriptor, {id: 'ExportOptions', inlineTemplate: true}).content);
const main = readFileSync(new URL('../ui/main.js', import.meta.url), 'utf8');

function renderRadios(message) {
    const inputs = [];
    const renderer = Vue.createRenderer({
        createElement(tag) {
            const node = new EventTarget();
            if (tag === 'input') inputs.push(node);
            return node;
        },
        patchProp(node, key, _, value) { node[key] = value; },
        createText: () => ({}), setElementText() {}, insert() {},
        parentNode: () => ({}), nextSibling: () => null,
    });
    renderer.createApp({render: message}).mount({});
    return inputs.filter(input => input.type === 'radio');
}

function exportPage(context) {
    return runInNewContext(navigationScript + '\nexportData', {
        history: {}, matchMedia: () => ({}), document: {getElementById: () => null},
        validateTokenOrRedirect: async () => true, ...context,
    });
}

async function runExport(choices, cancel = false) {
    const requests = [], downloads = [], selections = [];
    let button;
    const ElMessageBox = {
        async confirm(message, _, buttons) {
            const radios = renderRadios(message);
            const checked = () => radios.filter(radio => radio.checked).map(radio => radio.value);
            selections.push(checked());
            for (const choice of choices) {
                radios.find(radio => radio.value === choice).dispatchEvent(new Event('change'));
                await Vue.nextTick();
                selections.push(checked());
            }
            button = cancel ? buttons.cancelButtonText : buttons.confirmButtonText;
            return cancel ? Promise.reject('cancel') : 'confirm';
        },
    };
    const NavUI = loadModule(main, {'./ExportOptions.vue': options, './elements.js': {ElMessageBox}});
    const run = exportPage({
        NavUI,
        fetchWithAuth: async (url, init) => {
            requests.push([url, init.method]);
            return Response.json({categories: {工具: {links: [{name: '示例', url: 'https://example.org/'}]}}});
        },
        URL, setTimeout: callback => callback(), customAlert: assert.fail,
        document: {
            getElementById: () => null, body: {appendChild() {}},
            createElement: () => ({
                click() { downloads.push({name: this.download, url: this.href, file: resolveObjectURL(this.href)}); },
                remove() {},
            }),
        },
    });
    await run();
    assert.equal(button, cancel ? '取消' : '导出');
    assert.deepEqual(selections, ['json', ...choices].map(value => [value]));
    return {requests, downloads};
}

for (const choices of [[], ['txt', 'json'], ['html'], ['txt']]) {
    const format = choices.at(-1) ?? 'json';
    test((choices.length ? '选择' : '默认') + ' ' + format + ' 后确认导出，下载一个对应格式的文件', async () => {
        const {requests, downloads} = await runExport(choices);
        assert.deepEqual(requests, [['/api/exportData', 'POST']]);
        assert.equal(downloads.length, 1);
        const [{name, url, file}] = downloads;
        assert.ok(name.endsWith('.' + format));
        assert.match(await file.text(), /示例/);
        assert.equal(resolveObjectURL(url), undefined);
    });
}

test('切换格式后取消导出，不请求配置或下载文件', async () => {
    assert.deepEqual(await runExport(['html'], true), {requests: [], downloads: []});
});

test('登录校验失败时不打开导出弹窗，也不读取配置', async () => {
    const run = exportPage({
        validateTokenOrRedirect: async () => false,
        NavUI: {chooseExportFormat: assert.fail}, fetchWithAuth: assert.fail,
    });
    await run();
});

test('导出请求失败时不生成文件，只有登录过期时退出登录', async () => {
    for (const status of [401, 500]) {
        const events = [];
        const run = exportPage({
            NavUI: {chooseExportFormat: async () => 'txt', createExportFile: () => events.push('生成文件')},
            fetchWithAuth: async () => Response.json({}, {status}),
            logout: () => events.push('退出登录'), customAlert: message => events.push(message),
        });
        await run();
        assert.deepEqual(events, status === 401 ? ['退出登录', '登录凭证已过期，请重新登录'] : ['导出失败']);
    }
});
