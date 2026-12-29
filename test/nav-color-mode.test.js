import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { navigationScript } from '../lib/nav-interactions.js';

function colorModePage({reduced = false, ready} = {}) {
    const classes = new Set(), styles = new Map(), frames = new Set(), saved = [];
    const button = {
        addEventListener(type, fn) { this[type] = fn; },
        setAttribute(name, value) { this[name] = value; },
        getBoundingClientRect: () => ({left: 332, top: 12, width: 44, height: 44}),
    };
    const document = {
        getElementById: id => id === 'color-mode-toggle' ? button : null,
        documentElement: {
            classList: {
                contains: name => classes.has(name),
                add: name => classes.add(name),
                remove: name => classes.delete(name),
            },
            style: {
                setProperty: (name, value) => styles.set(name, value),
                removeProperty: name => styles.delete(name),
            },
        },
    };
    runInNewContext(navigationScript + '\ninitColorMode()', {
        document, history: {}, innerWidth: 390, innerHeight: 844, lakeScene: {ready},
        matchMedia: () => ({matches: reduced}),
        requestAnimationFrame(fn) { frames.add(fn); return fn; },
        cancelAnimationFrame: fn => frames.delete(fn),
        applyTheme: dark => dark ? classes.add('dark') : classes.delete('dark'),
        safeSetItem: (name, value) => saved.push([name, value]),
    });
    function frame() {
        for (const fn of [...frames]) { frames.delete(fn); fn(); }
    }
    return {button, document, classes, styles, saved, frame};
}

test('备用湖景就绪后才切换，圆心为点击点，半径覆盖最远角', async () => {
    let prepared, update, finish;
    const ready = new Promise(resolve => { prepared = resolve; });
    const {button, document, classes, styles, saved, frame} = colorModePage({ready});
    const finished = new Promise(resolve => { finish = resolve; });
    document.startViewTransition = callback => {
        update = callback;
        return {ready: Promise.resolve(), finished};
    };
    assert.equal(button['aria-label'], '切换到深色模式');
    const click = button.click({clientX: 350, clientY: 26, detail: 1});
    await Promise.resolve();
    assert.equal(update, undefined);
    prepared();
    await click;
    assert.deepEqual(saved, []);
    update();
    assert.deepEqual(saved, [['theme', 'dark']]);
    assert.equal(button['aria-label'], '切换到亮色模式');
    assert.equal(styles.get('--theme-center'), '350px 26px');
    assert.equal(styles.get('--theme-radius'), Math.hypot(350, 818) + 'px');
    frame();
    assert.ok(classes.has('theme-updating'));
    frame();
    assert.ok(!classes.has('theme-updating'));
    assert.ok(classes.has('theme-transition'));
    finish();
    await finished;
    assert.deepEqual([...classes], ['dark']);
    assert.equal(styles.size, 0);
});

test('键盘操作从按钮中心展开，连点跳过旧动画时保留新动画的样式', async () => {
    const {button, document, styles, classes, saved} = colorModePage();
    const end = [];
    document.startViewTransition = update => {
        update();
        return {ready: Promise.resolve(), finished: new Promise(resolve => end.push(resolve))};
    };
    await button.click({clientX: 336, clientY: 28, detail: 1});
    await button.click({clientX: 0, clientY: 0, detail: 0});
    end[0]();
    await Promise.resolve();
    assert.ok(classes.has('theme-transition'));
    assert.equal(styles.get('--theme-center'), '354px 34px');
    assert.deepEqual(saved, [['theme', 'dark'], ['theme', 'light']]);
    end[1]();
    await Promise.resolve();
    assert.equal(styles.size, 0);
});

test('减少动效、缺少过渡 API 或启动失败时，仍能直接切换并保存颜色模式', async () => {
    for (const mode of ['reduced', 'unsupported', 'failed']) {
        const {document, button, classes, styles, saved} = colorModePage({reduced: mode === 'reduced'});
        let attempts = 0;
        if (mode !== 'unsupported') document.startViewTransition = () => {
            attempts++;
            throw new Error('无法创建快照');
        };
        await button.click({clientX: 350, clientY: 25, detail: 1});
        assert.equal(attempts, mode === 'failed' ? 1 : 0);
        assert.ok(classes.has('dark'));
        assert.ok(!classes.has('theme-transition'));
        assert.equal(styles.size, 0);
        assert.deepEqual(saved, [['theme', 'dark']]);
    }
});
