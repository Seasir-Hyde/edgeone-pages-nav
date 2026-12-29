import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { navigationScript } from '../lib/nav-interactions.js';

function createClassList() {
    const values = new Set();
    return {
        add(value) { values.add(value); },
        remove(value) { values.delete(value); },
        contains(value) { return values.has(value); },
        toggle(value, force) {
            if (force === undefined ? !values.has(value) : force) values.add(value);
            else values.delete(value);
        },
    };
}

function createFullscreenPage({supported = true} = {}) {
    const listeners = {};
    const buttonListeners = {};
    const timers = new Set();
    const button = {
        classList: createClassList(),
        setAttribute(name, value) { this[name] = value; },
        addEventListener(type, listener) { buttonListeners[type] = listener; },
    };
    const root = {classList: createClassList()};
    const document = {
        documentElement: root,
        fullscreenElement: null,
        getElementById(id) {
            return id === 'fullscreen-btn' ? button : null;
        },
        addEventListener(type, listener) { listeners[type] = listener; },
    };
    let requests = 0;
    let exits = 0;
    if (supported) {
        root.requestFullscreen = () => {
            requests++;
            document.fullscreenElement = root;
            return Promise.resolve();
        };
        document.exitFullscreen = () => {
            exits++;
            document.fullscreenElement = null;
            return Promise.resolve();
        };
    }
    const context = {
        document,
        history: {},
        matchMedia: () => ({matches: false}),
        setTimeout(fn) { timers.add(fn); return fn; },
        clearTimeout(fn) { timers.delete(fn); },
    };
    runInNewContext(navigationScript + '\ninitFullscreenButton()', context);
    return {
        button, root, document, timers, click: () => buttonListeners.click(),
        change: type => listeners[type]?.(),
        get requests() { return requests; },
        get exits() { return exits; },
    };
}

test('移动端 WebKit 前缀 API 也能切换全屏', async () => {
    const page = createFullscreenPage({supported: false});
    page.root.webkitRequestFullscreen = () => {
        page.document.webkitFullscreenElement = page.root;
        return Promise.resolve();
    };
    page.document.webkitExitFullscreen = () => {
        page.document.webkitFullscreenElement = null;
        return Promise.resolve();
    };
    page.click();
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(page.button['aria-label'], '退出全屏');
    page.click();
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(page.button['aria-label'], '进入全屏');
});

test('全屏按钮可进入、退出并同步浏览器触发的退出状态', async () => {
    const page = createFullscreenPage();
    assert.equal(page.button['aria-label'], '进入全屏');
    assert.equal(page.button['aria-pressed'], 'false');
    page.click();
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(page.requests, 1);
    assert.equal(page.button['aria-label'], '退出全屏');
    assert.equal(page.button['aria-pressed'], 'true');
    page.click();
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(page.exits, 1);
    assert.equal(page.button['aria-label'], '进入全屏');

    page.document.fullscreenElement = page.root;
    page.change('fullscreenchange');
    assert.equal(page.button['aria-pressed'], 'true');
    assert.equal(page.button['aria-label'], '退出全屏');
    page.document.fullscreenElement = null;
    page.change('fullscreenchange');
    assert.equal(page.button['aria-pressed'], 'false');
    assert.equal(page.button['aria-label'], '进入全屏');
});

test('点击后短暂显示当前操作提示，连续切换时从最后一次点击重新计时', () => {
    const page = createFullscreenPage({supported: false});
    const showingTip = () => page.button.classList.contains('show-tip');
    assert.equal(showingTip(), false);
    page.click();
    assert.equal(showingTip(), true);
    assert.equal(page.button['aria-label'], '退出全屏');
    const [first] = page.timers;
    page.click();
    assert.equal(showingTip(), true);
    assert.equal(page.button['aria-label'], '进入全屏');
    assert.equal(page.timers.has(first), false);
    assert.equal(page.timers.size, 1);
    const [dismiss] = page.timers;
    dismiss();
    assert.equal(showingTip(), false);
});

test('不支持原生 API 时使用页面全屏回退并可再次退出', () => {
    const page = createFullscreenPage({supported: false});
    page.click();
    assert.equal(page.root.classList.contains('nav-fullscreen-fallback'), true);
    assert.equal(page.button['aria-label'], '退出全屏');
    page.click();
    assert.equal(page.root.classList.contains('nav-fullscreen-fallback'), false);
    assert.equal(page.button['aria-label'], '进入全屏');
});
