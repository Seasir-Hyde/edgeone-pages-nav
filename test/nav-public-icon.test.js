import assert from 'node:assert/strict';
import test from 'node:test';
import { EventEmitter } from 'node:events';
import { Readable } from 'node:stream';
import dns from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import { servePublicIcon, signIcon } from '../lib/nav-public-icon.js';

const secret = 'test'.repeat(8);
const source = 'https://icons.example/导航.svg?size=64&key=a+b';
const svg = '<?xml version="1.0"?>\n<!-- icon --><svg xmlns="http://www.w3.org/2000/svg"/>';
function request(src = source, sig = signIcon(src, secret), method = 'GET') {
    return new Request('https://nav.example/api/nav-icon?' + new URLSearchParams({src, sig}), {
        method, headers: {Cookie: 'session=private', Authorization: 'Bearer private'},
    });
}

// 完整替换网络调用，记录真实传入的连接选项，并用内存流模拟上游分块响应。
function mockNetwork(t, ...replies) {
    const calls = [];
    function get(url, options, resolve) {
        calls.push({url, options});
        const req = new EventEmitter();
        const reply = replies.shift();
        queueMicrotask(() => {
            if (!reply || reply instanceof Error) return req.emit('error', reply ?? new Error('Unexpected request'));
            const {type = 'image/svg+xml', status = 200, headers, chunks = [Buffer.from(svg)]} = reply;
            resolve(Object.assign(Readable.from(chunks), {
                statusCode: status, headers: {'content-type': type, ...headers},
            }));
        });
        return req;
    }
    t.mock.method(http, 'get', get);
    t.mock.method(https, 'get', get);
    return calls;
}

async function fallback(res) {
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('content-type'), 'image/svg+xml');
    assert.match(res.headers.get('cache-control'), /max-age=300, s-maxage=300$/);
    assert.match(await res.text(), /^<svg\b[^>]*><circle/);
}

test('签名绑定原始 URL 和密钥，缺失或篡改时不访问上游', async t => {
    const calls = mockNetwork(t);
    const sig = signIcon(source, secret);
    assert.match(sig, /^[\w-]{22}$/);
    for (const req of [request(source, ''), request(source, signIcon(source, 'other')), request(source + '2', sig)]) {
        const res = await servePublicIcon(req, secret);
        assert.equal(res.status, 403);
        assert.equal(res.headers.get('cache-control'), 'no-store');
    }
    assert.equal((await servePublicIcon(request(source, sig, 'POST'), secret)).status, 405);
    assert.equal(calls.length, 0);
});

test('即使有签名也拦截不合法协议、凭证、非标准端口和非公开 IP', async t => {
    const calls = mockNetwork(t);
    for (const src of [
        'bad', 'file:///tmp/icon.png', 'https://a:b@icons.example/', 'http://icons.example:443/',
        'https://localhost/', 'https://x.localhost./', 'http://127.1/', 'http://2130706433/',
        'http://10.1.2.3/', 'http://172.31.1.2/', 'http://192.168.1.1/', 'http://169.254.169.254/',
        'http://100.64.0.1/', 'https://[::1]/', 'https://[fc00::1]/', 'https://[fe80::1]/',
        'http://[::ffff:127.0.0.1]/', 'http://[64:ff9b::a00:1]/', 'https://[2002:7f00:1::]/',
    ]) await fallback(await servePublicIcon(request(src), secret));
    assert.equal(calls.length, 0);
});

test('通过连接回调只解析一次，混有内网地址的 DNS 结果整体拒绝', async t => {
    const calls = mockNetwork(t, {});
    await servePublicIcon(request(), secret);
    const {lookup} = calls[0].options;
    const answers = [{address: '8.8.8.8', family: 4}, {address: '2606:4700:4700::1111', family: 6}];
    const resolver = t.mock.method(dns, 'lookup', (name, options, done) => {
        assert.equal(options.all, true);
        done(null, answers);
    });
    const resolve = all => new Promise((accept, reject) => lookup('icons.example', {all},
        (error, ...results) => error ? reject(error) : accept(results)));
    assert.deepEqual(await resolve(true), [answers]);
    assert.equal(resolver.mock.callCount(), 1);
    assert.deepEqual(await resolve(false), ['8.8.8.8', 4]);
    answers.push({address: '127.0.0.1', family: 4});
    await assert.rejects(resolve(true));
    await assert.rejects(resolve(false));
});

test('SVG 隔离、缓存且不双向转发凭证，支持真实 ICO 类型及 HEAD', async t => {
    const ico = Buffer.from([0, 0, 1, 0, 1, 0]);
    const calls = mockNetwork(t,
        {type: 'image/svg+xml; charset=utf-8', headers: {'set-cookie': ['upstream=1']}},
        {type: 'image/vnd.microsoft.icon', chunks: [ico]}, {});
    const res = await servePublicIcon(request(), secret);
    const {url, options} = calls[0];
    assert.equal(url.href, new URL(source).href);
    assert.equal(options.rejectUnauthorized, true);
    assert.ok(options.signal instanceof AbortSignal);
    assert.deepEqual(Object.keys(options.headers), ['Accept', 'Accept-Encoding']);
    assert.equal(res.headers.get('set-cookie'), null);
    assert.match(res.headers.get('content-security-policy'), /default-src 'none'.*sandbox/);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('cache-control'), 'public, max-age=604800, s-maxage=604800');
    assert.equal(await res.text(), svg);
    const icon = await servePublicIcon(request('http://icons.example/favicon.ico'), secret);
    assert.equal(icon.headers.get('content-type'), 'image/vnd.microsoft.icon');
    assert.deepEqual(Buffer.from(await icon.arrayBuffer()), ico);
    assert.equal((await servePublicIcon(request(source, undefined, 'HEAD'), secret)).body, null);
});

test('逐跳校验地址，禁止 HTTPS 降级，最多两跳且共用超时预算', async t => {
    const redirect = location => ({status: 302, headers: {location}});
    const next = redirect('/next.svg');
    const calls = mockNetwork(t, redirect('https://127.0.0.1/'), redirect('http://icons.example/'),
        next, next, next, next, {});
    for (let i = 0; i < 3; i++) await fallback(await servePublicIcon(request(), secret));
    assert.equal(calls.length, 5);
    assert.equal(calls[2].options.signal, calls[4].options.signal);
    assert.equal(await (await servePublicIcon(request(), secret)).text(), svg);
    assert.equal(calls[6].url.pathname, '/next.svg');
});

test('证书错误、上游故障、非图像和超限分块均返回短缓存的本地图标', async t => {
    const large = Buffer.alloc(300 * 1024);
    const calls = mockNetwork(t, new Error('CERT_HAS_EXPIRED'), {status: 404},
        {type: 'text/html'}, {type: 'image/jpeg'}, {chunks: [Buffer.from('<html/>')]},
        {headers: {'content-length': '1000000'}}, {chunks: [Buffer.from(svg), large, large]});
    for (let i = 0; i < 7; i++) await fallback(await servePublicIcon(request(), secret));
    assert.equal(calls.length, 7);
});
