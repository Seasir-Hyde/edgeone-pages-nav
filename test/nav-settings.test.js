import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { transformSync } from 'esbuild';
import * as Vue from 'vue';
import { compileScript, parse } from 'vue/compiler-sfc';

// 编译真实侧栏和设置组，用普通元素代替浮层、按钮，跳过无关弹窗。
function component(name, imports = {}) {
    const source = readFileSync(new URL('../ui/' + name + '.vue', import.meta.url), 'utf8');
    const script = compileScript(parse(source).descriptor, {id: name, inlineTemplate: true});
    const modules = {
        vue: Vue, '@element-plus/icons-vue': {ArrowDown: 'svg', Search: 'svg'},
        './elements.js': {ElPopover: 'section', ElButton: 'button', ElIcon: 'i', ElSwitch: 'input',
            ElMenu: () => null, ElDialog: () => null},
        './WallpaperDialog.vue': () => null, ...imports,
    };
    const module = {};
    runInNewContext(transformSync(script.content, {format: 'cjs'}).code, {
        module, require: key => modules[key],
        matchMedia: () => ({matches: false, addEventListener() {}}),
        document: {addEventListener() {}, querySelector: () => null},
    });
    return module.exports.default;
}

test('访客仅能展开个性化，登录后两组可互斥展开、收起，重新打开设置时折叠', async () => {
    const Sidebar = component('Sidebar', {'./SettingsGroup.vue': component('SettingsGroup')});
    const elements = {};
    const renderer = Vue.createRenderer({
        createElement: () => ({style: {}, scrollIntoView() {}}),
        patchProp(node, key, _, value) {
            node[key] = value;
            if (key === 'id') elements[value] = node;
        },
        createText: text => ({text}), createComment: () => ({}), setText() {}, setElementText() {},
        insert(node, parent) { (parent.children ??= []).push(node); },
        remove() {}, parentNode: () => ({}), nextSibling: () => null, querySelector: () => ({}),
    });
    const ui = Vue.reactive({groups: [], settings: true, loggedIn: false});
    const app = renderer.createApp(Sidebar);
    app.provide('ui', ui);
    app.provide('actions', {closeSearchMenu() {}});
    app.mount({});

    const personal = 'settings-personalization', config = 'settings-config';
    const toggle = id => elements[id + '-toggle'].onClick();
    const options = id => elements[id].children.filter(el => el.onClick).map(el => el.children[0].text);
    function check(id, expanded) {
        const button = elements[id + '-toggle'];
        assert.equal(button['aria-expanded'], expanded);
        assert.equal(elements[button['aria-controls']].style.display !== 'none', expanded);
    }
    check(personal, false);
    assert.ok(!elements[config + '-toggle']);
    assert.ok(!elements[config]);
    await toggle(personal);
    check(personal, true);
    assert.deepEqual(options(personal), ['首页外观', '壁纸', '主题皮肤']);
    ui.loggedIn = true;
    await Vue.nextTick();
    check(config, false);
    await toggle(config);
    check(personal, false);
    check(config, true);
    assert.deepEqual(options(config), ['导出配置', '导入配置']);
    await toggle(config);
    check(config, false);
    await toggle(personal);
    ui.settings = false;
    await Vue.nextTick();
    ui.settings = true;
    await Vue.nextTick();
    check(personal, false);
    check(config, false);
});
