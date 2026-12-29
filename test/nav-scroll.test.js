import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { navigationScript } from '../lib/nav-interactions.js';

function scrollPage() {
    const window = {scrollY: 0, addEventListener(type, listener) { this[type] = listener; }};
    const mobile = {matches: true, addEventListener(type, listener) { this[type] = listener; }};
    function button() {
        const classes = new Set();
        return {classList: {
            contains: name => classes.has(name),
            remove: name => classes.delete(name),
            toggle: (name, on) => on ? classes.add(name) : classes.delete(name),
        }};
    }
    const tools = button(), back = button();
    const fields = {'nav-tools': tools, 'back-to-top-btn': back};
    const document = {
        documentElement: {scrollHeight: 1800, clientHeight: 800},
        getElementById: id => fields[id] ?? null,
    };
    runInNewContext(navigationScript + '\ninitScrollTools()', {
        window, document, history: {}, matchMedia: () => mobile,
    });
    return {
        scroll(y) {
            window.scrollY = y;
            window.scroll();
            return !tools.classList.contains('is-hidden');
        },
        resize(isMobile) { mobile.matches = isMobile; mobile.change(); },
        backVisible: () => !back.classList.contains('hidden'),
    };
}

test('手机下滑收起按钮，未到顶部时上滑即可显示，忽略抖动和边界回弹', () => {
    const {scroll} = scrollPage();
    assert.equal(scroll(0), true);
    assert.equal(scroll(600), false);
    assert.equal(scroll(598), false);
    assert.equal(scroll(596), false);
    assert.equal(scroll(594), true);
    assert.equal(scroll(599), true);
    assert.equal(scroll(605), false);
    assert.equal(scroll(1040), false);
    assert.equal(scroll(1000), false);
    assert.equal(scroll(980), true);
    assert.equal(scroll(-15), true);
    assert.equal(scroll(0), true);
});

test('切换到桌面时恢复按钮，返回顶部按钮仍按原有距离显示', () => {
    const {scroll, resize, backVisible} = scrollPage();
    assert.equal(scroll(300), false);
    assert.equal(backVisible(), false);
    resize(false);
    assert.equal(scroll(500), true);
    assert.equal(backVisible(), true);
    resize(true);
    assert.equal(scroll(501), true);
    assert.equal(scroll(520), false);
    assert.equal(scroll(0), true);
    assert.equal(backVisible(), false);
});
