import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { landscapeScript, landscapeWorkerScript } from '../lib/nav-landscape.js';

const workerUrl = '/api/nav-ui-lake.js';

function page({dark = false, scheduler = true, disabled = false, Worker} = {}) {
    const queue = [], saved = [], steps = [], timers = new Set();
    let resize;
    const stage = {
        clientWidth: 1440, clientHeight: 900, children: [{className: 'preview'}],
        classList: {
            add() { stage.fallback = true; },
            toggle(_, fallback) { stage.fallback = fallback; },
        },
        replaceChildren(...children) { this.children = children; },
        append(canvas) { this.children.push(canvas); },
        prepend(canvas) { this.children.unshift(canvas); },
        querySelector(selector) { return this.children.find(el => selector === '.' + el.className || selector === 'canvas.' + el.className); },
    };
    const root = {dark, classList: {contains: () => root.dark}};
    const document = {
        documentElement: root, getElementById: () => stage,
        createElement: () => ({
            getContext: () => disabled ? null : {scale() {}, fillRect() {}, drawImage() {}},
        }),
    };
    const window = {scrollY: 1, addEventListener(type, fn) { this[type] = fn; }};
    if (scheduler) window.scheduler = {yield: () => new Promise(resolve => queue.push(resolve))};
    let now = 0;
    // 正常路径用三段可控工作替代像素计算。禁用画布时使用真实生成器验证异常回退。
    const script = disabled ? landscapeScript : landscapeScript.replace('function* landscape(', 'function* drawPixels(');
    const scene = runInNewContext(script + '\nlakeScene', {
        document, window, ResizeObserver: class { constructor(fn) { resize = fn; } observe() {} },
        Worker, OffscreenCanvas: class {}, landscapeWorkerUrl: workerUrl,
        performance: {now: () => now},
        requestAnimationFrame(fn) { queue.push(fn); return fn; },
        cancelAnimationFrame(fn) { if (queue.includes(fn)) queue.splice(queue.indexOf(fn), 1); },
        setTimeout(fn, delay) {
            if (delay === 10000) timers.add(fn);
            else queue.push(fn);
            return fn;
        },
        clearTimeout(fn) { timers.delete(fn); },
        saveWallpaperPreview(id, mode, canvas) { if (id && canvas) saved.push([id, mode, canvas.className]); },
        *landscape(canvas) {
            steps.push(canvas.className);
            now += 7;
            yield;
            steps.push(canvas.className);
            yield true;
            steps.push(canvas.className);
        },
    });
    scene.init();
    scene.setWallpaper(null, 'fill', 'lake');
    async function next() {
        queue.shift()();
        await new Promise(setImmediate);
    }
    async function flush() {
        while (queue.length) await next();
    }
    async function finish() {
        await flush();
        assert.equal(timers.size, 0, '不能遗留等待中的 Worker 消息');
        await scene.ready;
    }
    return {scene, stage, steps, saved, root, next, flush, finish, window, resize, timers,
        visible: () => stage.children.map(el => el.className)};
}

test('先绘制页面再分段处理首张湖景，首张就绪才替换预览，昼夜两张都完成后解除等待', async () => {
    const {scene, steps, next, visible, finish, saved} = page({dark: true});
    let ready = false;
    scene.ready.then(() => { ready = true; });
    assert.deepEqual(steps, []);
    await next();
    assert.deepEqual(steps, []);
    await next();
    assert.deepEqual(steps, ['night']);
    await next();
    assert.deepEqual(steps, ['night', 'night']);
    assert.deepEqual(visible(), ['preview']);
    await next();
    assert.deepEqual(visible(), ['night']);
    assert.equal(ready, false);
    await finish();
    assert.equal(ready, true);
    assert.deepEqual(visible(), ['day', 'night']);
    assert.deepEqual(saved, [['lake', 'fill', 'night']]);
});

test('没有 scheduler 时仍可打断首张湖景，切换图片后旧分片不会覆盖新壁纸', async () => {
    const {scene, steps, next, visible, finish, saved} = page({scheduler: false});
    const previous = scene.ready;
    await next();
    await next();
    scene.setWallpaper({width: 640, height: 480}, 'fill', 'photo');
    await finish();
    await previous;
    assert.deepEqual(steps, ['day']);
    assert.deepEqual(visible(), ['wallpaper']);
    assert.deepEqual(saved, [['photo', 'fill', 'wallpaper']]);
});

test('绘制途中直接切换深色时使用渐变托底，缓存只写最终匹配的画布', async () => {
    const {scene, root, stage, finish, saved} = page();
    root.dark = true;
    scene.themeChanged();
    assert.equal(stage.fallback, true);
    await finish();
    assert.equal(stage.fallback, false);
    assert.equal(scene.currentCanvas().className, 'night');
    assert.deepEqual(saved, [['lake', 'fill', 'night']]);
});

test('浏览器禁用画布时首张绘制失败保留渐变并解除等待', async () => {
    const {stage, finish, visible} = page({disabled: true});
    await finish();
    assert.deepEqual(visible(), []);
    assert.equal(stage.fallback, true);
});

// 在独立作用域执行真实的 Worker 通信逻辑，测试自行决定何时交付或丢弃位图。
function workerPage(options) {
    const workers = [], messages = [], bitmaps = [];
    class Worker {
        terminated = 0;
        constructor(url) {
            this.url = url;
            workers.push(this);
            this.scope = {postMessage: (data, transfer) => {
                assert.equal(transfer[0], data);
                bitmaps.push(data);
                this.onmessage({data});
            }};
            runInNewContext(landscapeWorkerScript.replace('function* landscape(', 'function* drawPixels('), {
                self: this.scope,
                OffscreenCanvas: class {
                    transferToImageBitmap() {
                        return {width: this.width, height: this.height, close() { this.closed = true; }};
                    }
                },
                *landscape(canvas, dark, narrow, ratio) {
                    yield;
                    canvas.height = narrow ? 1200 : 900;
                    canvas.width = Math.round(ratio * canvas.height);
                },
            });
        }
        postMessage(data) { messages.push(data); }
        terminate() { this.terminated++; }
        async deliver() {
            this.scope.onmessage({data: messages.at(-1)});
            await new Promise(setImmediate);
        }
    }
    return {...page({...options, Worker}), workers, messages, bitmaps};
}

test('同一 Worker 按当前模式优先出图，接收后释放位图，两张都完成才终止', async () => {
    const p = workerPage({dark: true});
    const [worker] = p.workers;
    assert.equal(worker.url, workerUrl);
    await p.flush();
    assert.deepEqual(p.visible(), ['preview']);
    await worker.deliver();
    assert.deepEqual(p.visible(), ['night']);
    assert.equal(p.scene.currentCanvas().width, 1440);
    assert.equal(worker.terminated, 0);
    await p.flush();
    await worker.deliver();
    await p.finish();
    assert.deepEqual(p.messages.map(m => m.dark), [true, false]);
    assert.deepEqual(p.visible(), ['day', 'night']);
    assert.deepEqual(p.saved, [['lake', 'fill', 'night']]);
    assert.deepEqual(p.steps, []);
    assert.deepEqual(p.bitmaps.map(bitmap => bitmap.closed), [true, true]);
    assert.equal(p.timers.size, 0);
    assert.equal(worker.terminated, 1);
});

test('Worker 创建失败、超时或第二张出错时，只在主线程分片绘制未完成的画面', async () => {
    const blocked = page({Worker: class { constructor() { throw new Error('CSP'); } }});
    await blocked.finish();
    assert.deepEqual(blocked.steps, ['day', 'day', 'day', 'night', 'night', 'night']);
    for (const timeout of [false, true]) {
        const p = workerPage();
        const [worker] = p.workers;
        await p.flush();
        await worker.deliver();
        await p.flush();
        if (timeout) [...p.timers][0]();
        else worker.onerror();
        await new Promise(setImmediate);
        await p.finish();
        assert.deepEqual(p.steps, ['night', 'night', 'night']);
        assert.deepEqual(p.visible(), ['day', 'night']);
        assert.equal(worker.terminated, 1);
        assert.equal(p.timers.size, 0);
    }
});

test('窗口旋转、改换壁纸和退出页面时终止未完成任务，迟到的位图不覆盖当前画面', async () => {
    const p = workerPage();
    const first = p.scene.ready;
    await p.flush();
    p.stage.clientWidth = 440;
    p.resize([{contentRect: {width: 440, height: 900}}]);
    await p.next();
    assert.equal(p.workers[0].terminated, 1);
    await p.workers[0].deliver();
    assert.ok(p.bitmaps[0].closed);
    assert.deepEqual(p.visible(), ['preview']);
    await p.flush();
    assert.equal(p.messages[1].narrow, true);
    p.scene.setWallpaper({width: 640, height: 480}, 'fill', 'photo');
    await first;
    assert.equal(p.workers[1].terminated, 1);
    assert.deepEqual(p.visible(), ['wallpaper']);
    await p.finish();
    p.scene.setWallpaper(null, 'fill', 'lake');
    await p.flush();
    const last = p.scene.ready;
    p.window.pagehide({persisted: true});
    assert.equal(p.workers[2].terminated, 0);
    p.window.pagehide({persisted: false});
    await last;
    assert.equal(p.workers[2].terminated, 1);
    assert.deepEqual(p.steps, []);
    assert.equal(p.timers.size, 0);
});
