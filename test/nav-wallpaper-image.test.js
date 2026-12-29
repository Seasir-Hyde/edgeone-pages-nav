import assert from 'node:assert/strict';
import { resolveObjectURL } from 'node:buffer';
import test from 'node:test';
import { normalizeWallpaperUrl, prepareWallpaperImage } from '../lib/nav-wallpaper-image.js';

const url = 'https://example.org/wallpaper.jpg';
const jpeg = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], '湖.jpg', {type: 'image/jpeg'});

// 只模拟浏览器的解码和画布编码，保留真实 Blob URL、下载流和取消信号。
function browser(t, width, height, load = image => image.onload()) {
    const urls = [], draws = [], canvases = [];
    globalThis.Image = class {
        naturalWidth = width;
        naturalHeight = height;
        set src(value) { urls.push(value); load(this); }
        removeAttribute() {}
    };
    globalThis.document = {
        createElement(tag) {
            assert.equal(tag, 'canvas');
            const canvas = {
                getContext: () => ({drawImage: (_, x, y, w, h) => draws.push([x, y, w, h])}),
                toBlob: (done, type, quality) => {
                    assert.ok(quality > 0 && quality < 1);
                    done(new Blob(['已压缩'], {type}));
                },
            };
            canvases.push(canvas);
            return canvas;
        },
    };
    t.after(() => {
        delete globalThis.Image;
        delete globalThis.document;
        for (const value of urls) assert.equal(resolveObjectURL(value), undefined);
        assert.equal(canvases[0]?.width, 0);
    });
    return draws;
}

test('在线地址只接受不带凭据的 HTTPS 链接，规范化后保留查询参数', () => {
    assert.equal(normalizeWallpaperUrl(' HTTPS://EXAMPLE.ORG:443/wallpaper.jpg?w=360#demo '), url + '?w=360');
    for (const value of [null, '', '/a.jpg', 'http://a.test', 'https://', 'https://user:a@a.test',
        'data:image/png;base64,xxx', 'javascript:alert(1)', url + 'a'.repeat(2048)]) {
        assert.throws(() => normalizeWallpaperUrl(value), /HTTPS/);
    }
});

test('本地大图按长边和总像素双重限制等比压缩，缩略图来自已缩小的画布', async t => {
    const draws = browser(t, 6000, 3000);
    const {blob, thumbnail, width, height} = await prepareWallpaperImage(jpeg);
    assert.deepEqual([width, height], [2560, 1280]);
    assert.deepEqual(draws, [[0, 0, 2560, 1280], [0, 0, 240, 120]]);
    assert.equal(blob.type, 'image/webp');
    assert.equal(thumbnail.type, 'image/webp');
    assert.notEqual(blob, thumbnail);
});

test('在线图片下载不带凭据或来源，方图最多保留 400 万像素', async t => {
    const draws = browser(t, 4000, 4000);
    t.mock.method(globalThis, 'fetch', async (target, options) => {
        assert.equal(target, url);
        assert.equal(options.mode, 'cors');
        assert.equal(options.credentials, 'omit');
        assert.equal(options.referrerPolicy, 'no-referrer');
        return new Response(jpeg);
    });
    await prepareWallpaperImage(url);
    assert.deepEqual(draws, [[0, 0, 2000, 2000], [0, 0, 240, 240]]);
});

test('小图不放大，直接复用缩略图', async t => {
    const draws = browser(t, 30, 60);
    const {blob, thumbnail} = await prepareWallpaperImage(jpeg);
    assert.equal(blob, thumbnail);
    assert.deepEqual(draws, [[0, 0, 30, 60]]);
});

test('在绘制前拒绝错误格式、超大文件和过高分辨率', async t => {
    await assert.rejects(prepareWallpaperImage(new Blob(['<svg/>'], {type: 'image/png'})), /有效/);
    const oversized = new Blob([jpeg]);
    Object.defineProperty(oversized, 'size', {value: 20 * 1024 * 1024 + 1});
    await assert.rejects(prepareWallpaperImage(oversized), /20 MB/);
    const draws = browser(t, 9000, 5000);
    await assert.rejects(prepareWallpaperImage(jpeg), /分辨率/);
    assert.deepEqual(draws, []);
});

test('图片数据损坏时释放临时 URL，未绘制任何内容', async t => {
    const draws = browser(t, 0, 0, image => image.onerror());
    await assert.rejects(prepareWallpaperImage(jpeg), /有效/);
    assert.deepEqual(draws, []);
});

test('流式下载按声明和实际大小双重限制，网络错误提供跨域提示', async t => {
    const chunk = new Uint8Array(1024 * 1024);
    let reads = 0;
    const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('Failed to fetch'); });
    fetch.mock.mockImplementationOnce(async () => new Response(jpeg, {headers: {'Content-Length': 21 * chunk.length}}));
    await assert.rejects(prepareWallpaperImage(url), /20 MB/);
    fetch.mock.mockImplementationOnce(async () => new Response(new ReadableStream({
        pull(controller) {
            if (++reads > 22) return controller.close();
            controller.enqueue(chunk);
        },
    })));
    await assert.rejects(prepareWallpaperImage(url), /20 MB/);
    await assert.rejects(prepareWallpaperImage(url), /跨域/);
});

test('取消下载会中止请求，取消解码会释放临时 URL 并跳过绘制', async t => {
    const controller = new AbortController();
    t.mock.method(globalThis, 'fetch', (_, {signal}) => new Promise((resolve, reject) => {
        signal.addEventListener('abort', () => reject(signal.reason));
    }));
    const pending = prepareWallpaperImage(url, controller.signal);
    controller.abort();
    await assert.rejects(pending, {name: 'AbortError'});
    const local = new AbortController();
    const draws = browser(t, 500, 500, () => local.abort());
    await assert.rejects(prepareWallpaperImage(jpeg, local.signal), {name: 'AbortError'});
    assert.deepEqual(draws, []);
});
