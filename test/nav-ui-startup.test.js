import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { onRequest } from '../lib/nav-worker.js';

test('首页引用的脚本无需模块导出即可提供侧边栏挂载函数', async () => {
    const env = {
        CARD_ORDER: {async get() { return null; }},
        ADMIN_PASSWORD: 'test-password', JWT_SECRET: 'x'.repeat(32),
    };
    const get = path => onRequest({request: new Request('https://nav.example' + path), env});
    const home = await get('/');
    assert.equal(home.status, 200);
    const html = await home.text();
    const script = html.match(/<script\b[^>]*\bsrc="(\/api\/nav-ui-[^"]+\.js)"[^>]*>/);
    assert.ok(script, '首页应直接加载导航脚本');
    assert.match(script[0], /\bdefer\b/);

    const response = await get(script[1]);
    assert.equal(response.status, 200);
    const scope = {};
    runInNewContext(await response.text(), scope);
    assert.equal(typeof scope.NavUI?.mount, 'function');
});
