import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { transformSync } from 'esbuild';
import * as Vue from 'vue';
import { compileScript, parse } from 'vue/compiler-sfc';
import * as navMenus from '../lib/nav-menus.js';

// 编译真实侧栏和设置组，用普通元素代替浮层、按钮，跳过无关弹窗。
function component(name, imports = {}, globals = {}) {
    const source = readFileSync(new URL('../ui/' + name + '.vue', import.meta.url), 'utf8');
    const script = compileScript(parse(source).descriptor, {id: name, inlineTemplate: true});
    const modules = {
        vue: Vue, '@element-plus/icons-vue': {ArrowDown: 'svg', Search: 'svg'},
        './elements.js': {ElPopover: 'section', ElButton: 'button', ElIcon: 'i', ElSwitch: 'input',
            ElMenu: 'ul', ElMenuItem: 'li', ElDialog: () => null},
        './MenuIcon.vue': 'i', '../lib/nav-menus.js': navMenus,
        './WallpaperDialog.vue': () => null, ...imports,
    };
    const module = {};
    runInNewContext(transformSync(script.content, {format: 'cjs'}).code, {
        module, require: key => modules[key], ...globals,
    });
    return module.exports.default;
}

function mountSidebar(initial = {}, actions = {}) {
    const elements = {}, classes = new Set(), main = {inert: false};
    function media() {
        return {matches: false, addEventListener(type, handler) { this[type] = handler; }};
    }
    const mobile = media(), touch = media();
    const Sidebar = component('Sidebar', {'./SettingsGroup.vue': component('SettingsGroup')}, {
        matchMedia(query) {
            if (!query.includes('width')) return touch;
            const [, limit] = query.match(/width\s*<\s*(\d+)px/);
            mobile.breakpoint = Number(limit);
            return mobile;
        },
        ResizeObserver: class {
            constructor(callback) { this.callback = callback; }
            observe(node) { node.onResize = this.callback; }
            disconnect() {}
        },
        document: {
            documentElement: {classList: {toggle: (name, on) => on ? classes.add(name) : classes.delete(name)}},
            addEventListener() {}, querySelector: () => null, querySelectorAll: () => [main],
        },
    });
    const renderer = Vue.createRenderer({
        createElement: () => ({style: {}, scrollIntoView() {}}),
        patchProp(node, key, _, value) {
            node[key] = value;
            if (key === 'id') elements[value] = node;
            if (key === 'collapse') elements.menu = node;
            if (key === 'class' && value?.includes('category-backdrop')) elements.backdrop = node;
        },
        createText: text => ({text}), createComment: () => ({}), setText() {}, setElementText(node, text) { node.text = text; },
        insert(node, parent) { (parent.children ??= []).push(node); },
        remove(node) { if (node.id) delete elements[node.id]; },
        parentNode: () => ({}), nextSibling: () => null, querySelector: () => ({}),
    });
    const ui = Vue.reactive({groups: [], names: [], ungrouped: [], ungroupedIcons: {},
        settings: true, loggedIn: false, collapsed: false, layout: {autoHideSidebar: false}, ...initial});
    const app = renderer.createApp(Sidebar);
    app.provide('ui', ui);
    app.provide('actions', {
        closeSearchMenu() {},
        collapse(value) { ui.collapsed = value; },
        select(name) { ui.selected = name; },
        ...actions,
    });
    app.mount({});
    function resize(width) {
        mobile.matches = width < mobile.breakpoint;
        mobile.change();
        return Vue.nextTick();
    }
    return {ui, elements, classes, main, resize, touch};
}

test('未分组书签分类收起后保留图标和点击入口，展开后恢复名称和选中状态', async () => {
    const names = ['资料', '旅行'];
    const {ui, elements} = mountSidebar({names, ungrouped: names, ungroupedIcons: {旅行: '🌏'}});
    const items = () => elements.menu.children.filter(item => item.index?.startsWith('other:'));
    const labels = () => items().map(item => item.children.find(child => child.class === 'menu-title')?.text);
    assert.deepEqual(labels(), names);

    await elements['category-menu-toggle'].onClick();
    assert.equal(elements.menu.collapse, true);
    assert.deepEqual(items().map(item => item.title), names);
    assert.deepEqual(items().map(item => item['aria-label']), names);
    assert.deepEqual(items().map(item => item.children[0].icon), ['folder', '🌏']);
    assert.deepEqual(labels(), [undefined, undefined]);
    await items()[1].onClick();
    assert.equal(ui.selected, '旅行');
    assert.equal(items()[1]['aria-current'], 'true');
    assert.equal(ui.collapsed, true);

    await elements['category-menu-toggle'].onClick();
    assert.deepEqual(labels(), names);
    assert.equal(items()[1]['aria-current'], 'true');
});

test('未关联分类只在编辑且侧栏展开时显示换图标按钮，点击不触发分类切换', async () => {
    const names = ['资料', '旅行'], edits = [];
    const {ui, elements} = mountSidebar({names, ungrouped: names, selected: '资料'}, {
        editCategoryIcon: name => edits.push(name),
    });
    const row = () => elements.menu.children.find(item => item.index === 'other:旅行');
    const button = () => row().children.find(child => child['aria-label'] === '更换分类图标：旅行');
    assert.equal(button(), undefined);
    ui.editing = true;
    await Vue.nextTick();
    let stopped = false;
    await button().onClick({stopPropagation() { stopped = true; }});
    assert.equal(stopped, true);
    assert.deepEqual(edits, ['旅行']);
    assert.equal(ui.selected, '资料');
    await row().onClick();
    assert.equal(ui.selected, '旅行');
    await elements['category-menu-toggle'].onClick();
    assert.equal(button(), undefined);
});

test('访客仅能展开个性化，登录后两组可互斥展开、收起，重新打开设置时折叠', async () => {
    const {ui, elements} = mountSidebar();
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

test('平板开启自动隐藏后用按钮展开、点遮罩收起，切换为鼠标时解除背景锁定', async () => {
    const {ui, elements, classes, main, touch} = mountSidebar();
    touch.matches = true;
    touch.change();
    await Vue.nextTick();
    const drawer = elements['category-drawer'];
    assert.equal(drawer.inert, false);
    ui.layout.autoHideSidebar = true;
    await Vue.nextTick();
    assert.ok(classes.has('sidebar-drawer'));
    assert.equal(drawer.inert, true);
    assert.equal(elements['category-menu-toggle']['aria-expanded'], false);
    await elements['category-menu-toggle'].onClick();
    assert.equal(drawer.inert, false);
    assert.equal(main.inert, true);
    await elements.backdrop.onClick();
    assert.equal(drawer.inert, true);
    assert.equal(main.inert, false);

    await elements['category-menu-toggle'].onClick();
    touch.matches = false;
    touch.change();
    await Vue.nextTick();
    assert.ok(!classes.has('sidebar-drawer'));
    assert.equal(drawer.inert, false);
    assert.equal(main.inert, false);
    assert.equal(ui.layout.autoHideSidebar, true);
});

test('关闭自动隐藏后平板恢复常驻侧栏，手机仍使用抽屉', async () => {
    const {ui, resize, touch, classes} = mountSidebar();
    touch.matches = true;
    touch.change();
    ui.layout.autoHideSidebar = true;
    await Vue.nextTick();
    assert.ok(classes.has('sidebar-drawer'));
    ui.layout.autoHideSidebar = false;
    await Vue.nextTick();
    assert.ok(!classes.has('sidebar-drawer'));
    await resize(767);
    assert.ok(classes.has('sidebar-drawer'));
});

test('767px 使用完整抽屉，回到 768px 恢复桌面收起状态并解除背景锁定', async () => {
    const {elements, classes, main, resize} = mountSidebar({collapsed: true, layout: {autoHideSidebar: true}});
    await resize(767);
    assert.ok(classes.has('sidebar-drawer'));
    await elements['category-menu-toggle'].onClick();
    assert.equal(elements.menu.collapse, false);
    assert.equal(main.inert, true);
    await resize(768);
    assert.ok(!classes.has('sidebar-drawer'));
    assert.equal(elements.menu.collapse, true);
    assert.equal(main.inert, false);
});

test('窄屏编辑时可用关闭按钮收起抽屉，重新打开后按剩余内容显示滚动提示', async () => {
    const {elements, main, resize} = mountSidebar({editing: true, names: ['资料', '旅行']});
    const drawer = elements['category-drawer'];
    Object.assign(elements['category-menu'], {clientHeight: 300, scrollHeight: 650, scrollTop: 120});
    await resize(320);
    await elements['category-menu-toggle'].onClick();
    assert.ok(elements['category-sort-toggle']);
    assert.ok(elements['category-scroll-hint']);
    assert.equal(elements['category-drawer-close']['aria-label'], '收起侧边栏菜单');
    await elements['category-drawer-close'].onClick();
    assert.equal(drawer.inert, true);
    assert.equal(main.inert, false);
    assert.equal(elements['category-menu-toggle']['aria-expanded'], false);
    assert.ok(!elements['category-scroll-hint']);

    await elements['category-menu-toggle'].onClick();
    assert.ok(elements['category-scroll-hint']);
    await resize(768);
    assert.ok(!elements['category-drawer-close']);
    assert.ok(!elements['category-scroll-hint']);
});

test('手机上点击提示可下翻分类，滚到底、内容缩短或关闭抽屉后隐藏提示', async () => {
    const {elements, resize} = mountSidebar();
    const dock = elements['category-menu'];
    const hint = () => elements['category-scroll-hint'];
    Object.assign(dock, {clientHeight: 300, scrollHeight: 300, scrollTop: 0});
    dock.scrollBy = (_, dy) => {
        dock.scrollTop = Math.min(dock.scrollTop + dy, dock.scrollHeight - dock.clientHeight);
    };
    await resize(390);
    await elements['category-menu-toggle'].onClick();
    assert.ok(!hint());
    dock.scrollHeight = 500;
    await dock.children[0].onResize();
    assert.equal(hint()['aria-controls'], dock.id);
    hint().onClick();
    assert.equal(dock.scrollTop, 200);
    await dock.onScrollPassive();
    assert.ok(!hint());
    dock.scrollTop = 0;
    await dock.onScrollPassive();
    assert.ok(hint());
    dock.scrollHeight = 300;
    await dock.children[0].onResize();
    assert.ok(!hint());
    dock.clientHeight = 250;
    await dock.onResize();
    assert.ok(hint());
    await elements.backdrop.onClick();
    assert.ok(!hint());
});
