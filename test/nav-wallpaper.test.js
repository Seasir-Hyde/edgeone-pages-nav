import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { initialWallpaperScript } from '../lib/nav-interactions.js';
import { createWallpaper, intervalLimit, modes, presets, settingsFrom } from '../ui/wallpaper.js';

const [, first, second] = presets;
const online = 'https://example.org/view.png';
const file = new File(['original'], '山谷.png');

// 模拟 IndexedDB 的结构化克隆，避免配置或新增图片被引用共享，掩盖取消预览时的误写。
function memoryStore() {
    const data = new Map();
    return {
        async read(key = 'settings') { return structuredClone(data.get(key)); },
        async save(settings, added) {
            const images = settings.library.map(({id}) => [id, added.get(id) ?? data.get(id)]);
            data.clear();
            data.set('settings', structuredClone(settings));
            for (const [id, blob] of images) data.set(id, structuredClone(blob));
        },
    };
}

function fakeClock() {
    let now = 12345;
    const timers = new Map();
    return {
        Date: {now: () => now},
        setTimeout(fn, delay) { const id = Symbol(); timers.set(id, {fn, delay}); return id; },
        clearTimeout(id) { timers.delete(id); },
        delays: () => [...timers.values()].map(timer => timer.delay),
        advance(ms) { now += ms; },
        async tick() {
            assert.equal(timers.size, 1);
            const [[id, {fn, delay}]] = timers;
            timers.delete(id);
            now += delay;
            await fn();
        },
    };
}

async function page({store = memoryStore(), clock = fakeClock(), ...overrides} = {}) {
    const scene = {
        setWallpaper(image, mode, appliedId) {
            this.display = [image, mode];
            this.appliedId = appliedId;
        },
    };
    const controller = createWallpaper(scene, {
        store, clock,
        async prepare(source) {
            return {blob: new Blob([source.name ?? source]), thumbnail: new Blob(['thumb'])};
        },
        async load(source) {
            if (source instanceof Blob) return source.text();
            if (!source) throw new Error('缓存缺失');
            return presets.find(item => item.url === source).id;
        },
        ...overrides,
    });
    await controller.start();
    return {...controller, scene, store, clock};
}

// 只运行首屏脚本，此时还没有 Vue、IndexedDB 或正式画布。
function firstPaint(storage, dark = false) {
    const draws = [];
    const stage = {
        clientWidth: 1600, clientHeight: 900,
        append(image) { this.image = image; },
        contains(image) { return image === this.image; },
    };
    const document = {
        documentElement: {classList: {contains: () => dark}},
        getElementById: () => stage,
        createElement: () => ({
            getContext: () => ({drawImage: (...args) => draws.push(args)}),
            toDataURL: type => 'data:' + type + ';base64,/9j/2Q==',
        }),
    };
    const save = runInNewContext(initialWallpaperScript + '\nsaveWallpaperPreview', {
        document, localStorage: storage, Image: class { remove() { delete stage.image; } },
    });
    return {stage, save, draws};
}

test('刷新直接显示已应用的壁纸，重复加载不重新编码，恢复湖景后按昼夜匹配', () => {
    const storage = {
        getItem() { return this.value ?? null; },
        setItem(_, value) { this.value = value; },
    };
    const canvas = {className: 'wallpaper', width: 1600, height: 900};
    const initial = firstPaint(storage);
    initial.save(first.id, 'tile', canvas);
    assert.deepEqual(initial.draws, [[canvas, 0, 0, 800, 450]]);
    const refresh = firstPaint(storage);
    assert.equal(refresh.stage.image.src, JSON.parse(storage.value).source);
    assert.equal(refresh.stage.image.className, 'wallpaper');
    const dark = firstPaint(storage, true);
    assert.equal(dark.stage.image.className, 'wallpaper');
    assert.equal(dark.stage.image.src, refresh.stage.image.src);
    refresh.save(first.id, 'tile', canvas);
    refresh.save(undefined, 'fill', canvas);
    assert.equal(refresh.draws.length, 0);
    refresh.save('lake', 'fill', {...canvas, className: 'night'});
    assert.equal(firstPaint(storage).stage.image, undefined);
    const night = firstPaint(storage, true);
    assert.ok(night.stage.image);
    assert.notEqual(night.stage.image.className, 'wallpaper');
});

test('损坏或非本地的首屏预览可以被替换，写满时丢弃旧图且不影响壁纸应用', () => {
    const storage = {
        value: '{',
        getItem() { return this.value; },
        setItem(_, value) { this.value = value; },
        removeItem() { this.value = null; },
    };
    assert.equal(firstPaint(storage).stage.image, undefined);
    storage.value = JSON.stringify({scene: 'wallpaper', source: online});
    const initial = firstPaint(storage);
    assert.equal(initial.stage.image, undefined);
    const canvas = {className: 'wallpaper', width: 320, height: 200};
    initial.save(first.id, 'fit', canvas);
    const refresh = firstPaint(storage);
    refresh.stage.image.onerror();
    refresh.save(first.id, 'fit', canvas);
    assert.equal(refresh.draws.length, 1);
    storage.setItem = () => { throw new Error('quota'); };
    refresh.save(second.id, 'fit', canvas);
    assert.equal(storage.value, null);
});

test('默认显示湖景，预设和五种模式即时预览，取消后恢复上次已应用的壁纸', async () => {
    const app = await page();
    assert.deepEqual(app.scene.display, [null, 'fill']);
    await app.open();
    await app.select(first.id);
    assert.deepEqual(modes, {fill: '填充', fit: '适应', stretch: '拉伸', center: '居中', tile: '平铺'});
    for (const mode of Object.keys(modes)) {
        await app.changeMode(mode);
        assert.deepEqual(app.scene.display, [first.id, mode]);
    }
    assert.equal(await app.store.read(), undefined);
    assert.equal(app.scene.appliedId, undefined);
    await app.apply();
    assert.equal(app.scene.appliedId, first.id);
    await app.open();
    await app.reset();
    assert.deepEqual(app.scene.display, [null, 'fill']);
    assert.equal(app.scene.appliedId, undefined);
    await app.close();
    assert.deepEqual(app.scene.display, [first.id, 'tile']);
    assert.equal(app.scene.appliedId, first.id);
    assert.equal((await app.store.read()).selected, first.id);
});

test('本地与在线图片可保存和重启恢复，等价链接复用缓存，移除后仅清理对应图片', async () => {
    const app = await page();
    await app.open();
    await app.add([file]);
    assert.deepEqual(app.scene.display, [file.name, 'fill']);
    await app.add([online]);
    await app.changeMode('center');
    await app.apply();
    const {library} = await app.store.read();
    assert.deepEqual(library.map(item => item.name), [file.name, 'example.org']);
    assert.equal(await library[0].thumbnail.text(), 'thumb');
    app.dispose();

    const restored = await page({store: app.store, prepare: assert.fail});
    assert.deepEqual(restored.scene.display, [online, 'center']);
    await restored.open();
    await restored.select(library[0].id);
    assert.deepEqual(restored.scene.display, [file.name, 'center']);
    await restored.add([online + '#fragment']);
    assert.equal(restored.state.error, '');
    assert.equal(restored.state.draft.library.length, 2);
    assert.deepEqual(restored.scene.display, [online, 'center']);
    await restored.remove(library[1].id);
    assert.deepEqual(restored.scene.display, [null, 'center']);
    await restored.apply();
    assert.equal(await restored.store.read(library[1].id), undefined);
    assert.equal(await (await restored.store.read(library[0].id)).text(), file.name);
});

test('自定义轮换列表与间隔，预览和后台暂停，返回及重启按已过时间继续', async () => {
    const app = await page();
    const {clock, store, scene} = app;
    await app.open();
    app.rotate(true);
    for (const item of presets.slice(2)) await app.toggle(item.id);
    Object.assign(app.state.draft, {interval: 2, unit: 1});
    await app.apply();
    assert.deepEqual(clock.delays(), [2000]);
    await clock.tick();
    assert.deepEqual(scene.display, [first.id, 'fill']);
    assert.equal(scene.appliedId, first.id);
    await app.open();
    assert.equal(app.state.draft.selected, first.id);
    assert.deepEqual(clock.delays(), []);
    await app.select(second.id);
    await app.close();
    assert.deepEqual(scene.display, [first.id, 'fill']);
    await app.visibility(true);
    assert.deepEqual(clock.delays(), []);
    clock.advance(6300);
    await app.visibility(false);
    assert.deepEqual(scene.display, [null, 'fill']);
    assert.deepEqual(clock.delays(), [1700]);
    app.dispose();
    assert.deepEqual(clock.delays(), []);
    const restored = await page({store, clock});
    assert.deepEqual(clock.delays(), [1700]);
    await clock.tick();
    assert.deepEqual(restored.scene.display, [first.id, 'fill']);
    await restored.open();
    restored.rotate(false);
    await restored.apply();
    assert.deepEqual(clock.delays(), []);
});

test('无效链接、间隔或不足两张的列表不会提交错误配置', async () => {
    const app = await page();
    await app.open();
    await app.add(['javascript:invalid']);
    assert.match(app.state.error, /HTTPS/);
    assert.equal(app.state.draft.library.length, 0);
    app.rotate(true);
    for (const interval of [0, 1.2, intervalLimit + 1]) {
        Object.assign(app.state.draft, {interval, unit: 1});
        assert.match(app.validation(), /间隔/);
        await app.apply();
    }
    app.state.draft.interval = intervalLimit;
    assert.equal(app.validation(), '');
    for (const item of presets.slice(1)) await app.toggle(item.id);
    assert.match(app.validation(), /两张/);
    await app.apply();
    assert.equal(await app.store.read(), undefined);
});

test('损坏的历史设置丢弃未知壁纸、重复列表项和非法字段', () => {
    const invalid = settingsFrom({
        selected: 'missing', mode: 'constructor', interval: -1, unit: 1,
        library: [null, {id: 'image-1', name: '缺少缩略图'}],
        rotate: true, playlist: ['lake', 'lake', 'image-1', 'missing'],
    });
    assert.deepEqual(invalid, {...settingsFrom(), playlist: ['lake']});
});

test('保存失败可重试，缓存丢失时退回湖景并允许改选', async () => {
    const store = memoryStore();
    const app = await page({store});
    await app.open();
    await app.add([file]);
    const save = store.save;
    store.save = async () => { throw new Error('quota'); };
    await app.apply();
    assert.match(app.state.error, /未保存/);
    assert.equal(app.scene.appliedId, undefined);
    assert.equal(app.state.saving, false);
    store.save = save;
    await app.apply();
    const {selected} = await store.read();
    const blob = await store.read(selected);
    assert.equal(await blob.text(), file.name);
    const restored = await page({store: {...store, read: key => key ? undefined : store.read()}});
    assert.deepEqual(restored.scene.display, [null, 'fill']);
    assert.ok(restored.state.failed);
    await restored.open();
    await restored.select(first.id);
    await restored.apply();
    assert.equal((await store.read()).selected, first.id);
});

test('关闭时中止导入，迟到的图片和旧预览均不能覆盖新选择', async () => {
    let signal, finishImport, finishLoad;
    const app = await page({
        prepare(_, abort) { signal = abort; return new Promise(resolve => { finishImport = resolve; }); },
        load: source => source === first.url ? new Promise(resolve => { finishLoad = resolve; }) : second.id,
    });
    await app.open();
    const importing = app.add([online]);
    await app.close();
    assert.ok(signal.aborted);
    await app.open();
    const loading = app.select(first.id);
    await app.select(second.id);
    finishImport({blob: new Blob(), thumbnail: new Blob()});
    finishLoad(first.id);
    await Promise.all([importing, loading]);
    assert.deepEqual(app.scene.display, [second.id, 'fill']);
    assert.equal(app.state.draft.library.length, 0);
    assert.equal(app.state.loading || app.state.importing || app.state.failed, false);
});
