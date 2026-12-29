import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { initialLayoutScript, navigationScript } from '../lib/nav-interactions.js';

function layoutPage(storage) {
    const ui = {}, classes = new Set();
    const document = {
        getElementById: () => null, querySelector: () => null,
        documentElement: {style: {setProperty() {}, removeProperty() {}}},
        body: {classList: {
            add: name => classes.add(name),
            toggle: (name, on) => on ? classes.add(name) : classes.delete(name),
        }},
    };
    const context = {
        ui, document, history: {}, matchMedia: () => ({matches: false}), lakeScene: {refreshGlass() {}},
        localStorage: {getItem: key => storage.get(key) ?? null, removeItem: key => storage.delete(key)},
        safeSetItem(key, value) { storage.set(key, value); return true; },
    };
    runInNewContext(initialLayoutScript, context);
    const initiallyHidden = classes.has('sidebar-auto-hide');
    const {updateLayout, resetLayout} = runInNewContext(navigationScript + '\ninitLayout(savedLayout); ({updateLayout, resetLayout})', context);
    return {ui, classes, initiallyHidden, updateLayout, resetLayout};
}

test('侧边栏默认不自动隐藏，开启后立即生效并在刷新后保留', () => {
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
        assert.equal(page.ui.layout.autoHideSidebar, false);
        assert.equal(page.ui.layout.showSearch, false);
        page.updateLayout({autoHideSidebar});
        assert.equal(page.ui.layout.autoHideSidebar, false);
    }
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
