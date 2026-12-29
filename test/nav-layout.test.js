import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { initialLayoutScript, initialHeroScript, navigationScript } from '../lib/nav-interactions.js';

test('首次进入首页选中全部书签，点击子分类后可再次点击返回全部', () => {
    const ui = {};
    const children = ['观影', '音乐'].map(category => ({dataset: {category}}));
    const sections = {children, classList: {toggle() {}}};
    const fields = {'sections-container': sections, 'search-input': {value: ''}, 'nav-message': {}};
    const history = {state: null, replaceState(state) { this.state = state; }};
    const context = {
        ui, history, currentEngine: 'site', isEditMode: false, isLoggedIn: false,
        matchMedia: () => ({matches: true}), renderSidebarMenus() {},
        sectionId: name => name,
        document: {getElementById: id => fields[id] ?? children.find(s => s.dataset.category === id)},
    };
    const {selectCategory, ALL_GROUPS} = runInNewContext(navigationScript + `
        renderCategoryButtons();
        ({selectCategory, ALL_GROUPS})
    `, context);
    const visible = () => children.filter(s => !s.hidden).map(s => s.dataset.category);
    assert.equal(ui.selected, ALL_GROUPS);
    assert.deepEqual(visible(), ['观影', '音乐']);
    selectCategory('音乐');
    assert.equal(ui.selected, '音乐');
    assert.deepEqual(visible(), ['音乐']);
    selectCategory('音乐');
    assert.equal(ui.selected, ALL_GROUPS);
    assert.deepEqual(visible(), ['观影', '音乐']);
});

function layoutPage(storage) {
    const ui = {}, classes = new Set(), styles = new Map(), glassRefreshes = [];
    const document = {
        documentElement: {
            style: {
                setProperty: (name, value) => styles.set(name, value),
                getPropertyValue: name => styles.get(name) ?? '',
                removeProperty: name => styles.delete(name),
            },
            classList: {
                add: name => classes.add(name),
                toggle: (name, on) => on ? classes.add(name) : classes.delete(name),
            },
        },
    };
    const context = {
        ui, document, history: {}, matchMedia: () => ({matches: false, addEventListener() {}}),
        lakeScene: {refreshGlass() { glassRefreshes.push(styles.get('--search-radius')); }},
        setTimeout() {}, clearTimeout() {},
        localStorage: {getItem: key => storage.get(key) ?? null, removeItem: key => storage.delete(key)},
        safeSetItem(key, value) { storage.set(key, value); return true; },
    };
    runInNewContext(initialLayoutScript, context);
    const initiallyHidden = classes.has('sidebar-auto-hide');
    const fields = {
        'nav-clock': {}, 'nav-date': {}, 'nav-description': {hidden: true}, 'nav-weather': {hidden: true},
        'search-input': {value: ''},
    };
    const search = {hidden: true, setAttribute(name, value) { this[name] = value; }};
    document.getElementById = id => fields[id] ?? null;
    document.querySelector = selector => selector === '.nav-search' ? search : null;
    document.hidden = true; // 单独验证首屏排版，不发起天气请求。
    runInNewContext(initialHeroScript, context);
    const initial = structuredClone({...fields, searchHidden: search.hidden});
    const actions = runInNewContext(navigationScript + `
        initAppearance();
        initLayout(savedLayout);
        ({updateLayout, resetLayout, applyAppearance, saveAppearance, resetAppearance})
    `, context);
    glassRefreshes.length = 0;
    return {ui, classes, initiallyHidden, initial, search, styles, glassRefreshes, ...actions};
}

test('侧边栏默认不自动隐藏，开启后立即生效，刷新时在 body 创建前恢复', () => {
    const storage = new Map();
    const page = layoutPage(storage);
    assert.equal(page.ui.layout.autoHideSidebar, false);
    assert.ok(!page.classes.has('sidebar-auto-hide'));
    page.updateLayout({autoHideSidebar: true});
    assert.ok(page.classes.has('sidebar-auto-hide'));
    page.updateLayout({description: '主页'});
    assert.equal(JSON.parse(storage.get('navLayout.v1')).autoHideSidebar, true);
    const refreshed = layoutPage(storage);
    assert.ok(refreshed.initiallyHidden);
    assert.equal(refreshed.ui.layout.autoHideSidebar, true);
    assert.ok(refreshed.classes.has('sidebar-auto-hide'));
});

test('旧布局或非布尔值不会意外开启自动隐藏，其他设置仍保留', () => {
    for (const autoHideSidebar of [undefined, 'true', 1]) {
        const layout = JSON.stringify({autoHideSidebar, showSearch: false});
        const page = layoutPage(new Map([['navLayout.v1', layout]]));
        assert.ok(!page.initiallyHidden);
        assert.equal(page.initial.searchHidden, true);
        assert.equal(page.ui.layout.autoHideSidebar, false);
        assert.equal(page.ui.layout.showSearch, false);
        page.updateLayout({autoHideSidebar});
        assert.equal(page.ui.layout.autoHideSidebar, false);
    }
});

test('组件加载前已显示时钟、日期和天气占位，搜索框使用保存的布局', () => {
    const layout = {autoHideSidebar: true, showWeather: true, description: '  主页  '};
    const page = layoutPage(new Map([['navLayout.v1', JSON.stringify(layout)]]));
    const {initial} = page;
    assert.match(initial['nav-clock'].textContent, /^\d{2}:\d{2}:\d{2}$/);
    assert.match(initial['nav-date'].textContent, /月\d+日　星期/);
    assert.deepEqual(initial['nav-weather'], {hidden: false, textContent: '正在获取天气…'});
    assert.deepEqual(initial['nav-description'], {hidden: false, textContent: '主页'});
    assert.equal(initial.searchHidden, false);
    assert.equal(page.search.hidden, initial.searchHidden);
    page.updateLayout({showSearch: false});
    assert.equal(page.search.hidden, true);
    assert.equal(page.search['aria-hidden'], 'true');
});

test('恢复默认立即关闭侧边栏自动隐藏并清除布局记录', () => {
    const storage = new Map();
    const page = layoutPage(storage);
    page.updateLayout({autoHideSidebar: true});
    page.resetLayout();
    assert.equal(page.ui.layout.autoHideSidebar, false);
    assert.ok(!page.classes.has('sidebar-auto-hide'));
    assert.ok(!storage.has('navLayout.v1'));
});

test('旧外观保留卡片设置，搜索框圆角可独立预览、保存和重置', () => {
    const previous = JSON.stringify({'glass-tint': 42, 'bookmark-radius': 16});
    const storage = new Map([['navAppearance.v1', previous]]);
    const page = layoutPage(storage);
    assert.equal(page.styles.get('--search-radius'), '30px');
    assert.equal(page.styles.get('--glass-tint'), '42%');

    page.ui.appearance['search-radius'] = 12;
    page.applyAppearance();
    assert.equal(page.styles.get('--search-radius'), '12px');
    assert.equal(page.styles.get('--bookmark-radius'), '16px');
    assert.equal(storage.get('navAppearance.v1'), previous);
    assert.deepEqual(page.glassRefreshes, ['12px']);

    page.ui.appearance['glass-tint'] = 56;
    page.ui.appearance['bookmark-radius'] = 25;
    page.applyAppearance();
    assert.equal(page.styles.get('--glass-tint'), '56%');
    assert.equal(page.styles.get('--search-radius'), '12px');
    page.saveAppearance();
    assert.deepEqual(page.glassRefreshes, ['12px']);

    const refreshed = layoutPage(storage);
    assert.equal(refreshed.styles.get('--search-radius'), '12px');
    assert.equal(refreshed.styles.get('--bookmark-radius'), '25px');
    assert.equal(refreshed.styles.get('--glass-tint'), '56%');
    refreshed.resetAppearance();
    assert.equal(refreshed.styles.get('--search-radius'), '30px');
    assert.equal(refreshed.styles.get('--bookmark-radius'), '21px');
    assert.equal(refreshed.styles.get('--glass-tint'), '24%');
    assert.deepEqual(refreshed.glassRefreshes, ['30px']);
    assert.ok(!storage.has('navAppearance.v1'));
});

test('搜索框圆角读取时限制在 8–30px，非数字值回退到默认值', () => {
    for (const [value, expected] of [[2, 8], [32, 30], ['12', 30]]) {
        const saved = JSON.stringify({'search-radius': value});
        const page = layoutPage(new Map([['navAppearance.v1', saved]]));
        assert.equal(page.ui.appearance['search-radius'], expected);
        assert.equal(page.styles.get('--search-radius'), expected + 'px');
    }
});
