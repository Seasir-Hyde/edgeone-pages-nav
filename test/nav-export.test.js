import assert from 'node:assert/strict';
import test from 'node:test';
import { createExportFile } from '../lib/nav-export.js';

const date = new Date('2026-04-06T01:00:00+08:00');
const data = {
    categories: {
        '文档 & <工具>': {
            isHidden: true,
            links: [{
                name: '站点 "A" & B', url: 'https://example.org/?a=1&b=2',
                tips: '第一行\r\n<script>第二行</script>', icon: 'https://example.org/icon.png',
                isPrivate: true, isDirect: true,
            }],
        },
        旧分类: [{name: '旧书签', url: 'http://example.com/'}],
        空分类: {links: []},
    },
    menus: [{id: 'docs', name: '资源', icon: '书', children: ['文档 & <工具>']}],
};

test('省略格式与指定 JSON 完全一致，保留两空格缩进、UTC 日期和完整配置', async () => {
    for (const format of [undefined, 'json']) {
        const file = createExportFile(data, format, date);
        assert.equal(file.name, 'nav_export_2026-04-05.json');
        assert.equal(file.type, 'application/json');
        assert.equal(await file.text(), JSON.stringify(data, null, 2));
    }
});

test('TXT 生成与 Blob 备份兼容的单行 UTF-8 文本，可还原菜单、隐藏分类和私密书签', async () => {
    const file = createExportFile(data, 'txt', date);
    assert.equal(file.name, 'nav_export_2026-04-05.txt');
    assert.equal(file.type, 'text/plain;charset=utf-8');
    const content = await file.text();
    assert.equal(content, JSON.stringify(data));
    assert.deepEqual(JSON.parse(content), data);
});

test('HTML 按原顺序生成 Netscape 书签文件夹，处理旧版数组、空分类和特殊字符', async () => {
    const file = createExportFile(data, 'html', date);
    assert.equal(file.name, 'nav_export_2026-04-05.html');
    assert.equal(file.type, 'text/html;charset=utf-8');
    const html = await file.text();
    assert.match(html, /^<!DOCTYPE NETSCAPE-Bookmark-file-1>/);
    assert.match(html, /<META [^>]*charset=UTF-8/i);
    assert.deepEqual(html.match(/<H3>.*?<\/H3>/g), [
        '<H3>文档 &amp; &lt;工具&gt;</H3>', '<H3>旧分类</H3>', '<H3>空分类</H3>',
    ]);
    assert.match(html, /<DL><p>\s*<DT><A HREF="https:\/\/example.org\/\?a=1&amp;b=2">站点 &quot;A&quot; &amp; B<\/A>/);
    assert.ok(html.includes('<DD>第一行&#10;&lt;script&gt;第二行&lt;/script&gt;'));
    assert.ok(html.includes('<A HREF="http://example.com/">旧书签</A>'));
    assert.equal(html.match(/<DL>/g).length, 4);
    assert.equal(html.match(/<\/DL>/g).length, 4);
    assert.doesNotMatch(html, /<script>|isPrivate|isHidden/);
});

test('HTML 按服务端相同的规则解析网址，只为有效的 HTTP(S) 书签生成链接', async () => {
    const links = [
        {name: '保留', url: ' HTTPS://example.org/path '},
        {name: '无效', url: 'https://'},
        {name: '脚本', url: 'javascript:alert(1)'},
        {name: '本地', url: 'file:///local'},
    ];
    const html = await createExportFile({categories: {网址: links}}, 'html').text();
    assert.deepEqual(html.match(/<A .*?<\/A>/g), ['<A HREF="https://example.org/path">保留</A>']);
});

test('尚未保存数据时，JSON 保留原响应，TXT 提供导入所需的分类，HTML 提供空书签列表', async () => {
    assert.equal(await createExportFile({}).text(), '{}');
    assert.deepEqual(JSON.parse(await createExportFile({}, 'txt').text()), {categories: {}});
    assert.match(await createExportFile({}, 'html').text(), /<DL><p>\s*<\/DL><p>\s*$/);
});

test('拒绝未知格式，避免生成扩展名与内容不符的文件', () => {
    assert.throws(() => createExportFile(data, 'csv'), RangeError);
});
