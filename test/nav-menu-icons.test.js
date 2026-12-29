import assert from 'node:assert/strict';
import test from 'node:test';
import { readIconifyId, searchMenuIcons } from '../lib/nav-menu-icons.js';

test('Icônes 图标名、路径和详情链接直接定位到同一图标，无需搜索', async t => {
    const fetch = t.mock.method(globalThis, 'fetch', assert.fail);
    for (const value of ['  mdi:github ', 'mdi/github', 'https://icones.js.org/collection/mdi?icon=mdi:github',
        'https://icones.js.org/collection/all?s=github&icon=mdi%3Agithub']) {
        assert.equal(readIconifyId(value), 'mdi:github');
        assert.deepEqual(await searchMenuIcons(value), ['mdi:github']);
    }
    for (const value of ['https://example.org/collection/mdi?icon=mdi:github', 'https://icones.js.org/collection/mdi',
        'https://icones.js.org/collection/all?icon=javascript:foo', 'mdi:../../other', 'data:image/png;base64,abc']) {
        assert.equal(readIconifyId(value), '');
        assert.deepEqual(await searchMenuIcons(value), []);
    }
    assert.equal(fetch.mock.callCount(), 0);
});

test('图标搜索传递取消信号，过滤非法与重复结果并保持搜索顺序', async t => {
    const controller = new AbortController();
    t.mock.method(globalThis, 'fetch', async (url, init) => {
        assert.equal(url, 'https://api.iconify.design/search?query=arrow+left&limit=32');
        assert.equal(init.signal, controller.signal);
        assert.equal(init.credentials, 'omit');
        assert.equal(init.referrerPolicy, 'no-referrer');
        return Response.json({icons: ['mdi:arrow-left', 'mdi:arrow-left', 'javascript:foo',
            'https://example.org/icon', null, 'lucide:arrow-left']});
    });
    assert.deepEqual(await searchMenuIcons('arrow left', controller.signal), ['mdi:arrow-left', 'lucide:arrow-left']);
});

test('图标搜索无结果和服务异常分别处理', async t => {
    const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({icons: []}));
    assert.deepEqual(await searchMenuIcons('no-result'), []);
    fetch.mock.mockImplementation(async () => new Response('', {status: 503}));
    await assert.rejects(searchMenuIcons('rocket'), /图标搜索失败/);
});
