import assert from 'node:assert/strict';
import test from 'node:test';
import { defaultMenus, publicMenus, sanitizeMenus } from '../lib/nav-menus.js';

const menu = {
    id: 'resources', name: '资源', icon: '🧑🏽‍💻',
    children: ['前端', '文档', '内部'],
    childIcons: {前端: 'https://example.org/frontend.png', 文档: '书', 内部: 'work'},
};

test('保留原有菜单结构和显式清空的菜单', () => {
    assert.deepEqual(sanitizeMenus(defaultMenus), defaultMenus);
    assert.deepEqual(sanitizeMenus([]), []);
});

test('菜单和分类可混用内置图标、表情、单字、图片网址和上传的 PNG', () => {
    const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const other = {id: 'other', name: '其他', icon: png, children: ['前端'], childIcons: {前端: '🌐'}};
    const menus = [menu, other];
    assert.deepEqual(sanitizeMenus(JSON.parse(JSON.stringify(menus))), menus);
});

test('菜单和关联分类使用相同的图标校验', () => {
    for (const icon of ['', '多个字', 'https://', 'ftp://example.org/icon', 'data:image/svg+xml,<svg/>',
        'javascript:alert(1)', 'https://example.org/' + 'a'.repeat(2048), {}, null]) {
        assert.equal(sanitizeMenus([{...menu, icon}]), null);
        assert.equal(sanitizeMenus([{...menu, childIcons: {前端: icon}}]), null);
    }
    assert.equal(sanitizeMenus([{...menu, childIcons: []}]), null);
});

test('清除失效关联并从访客数据中移除不可见分类的名称和图标', () => {
    const [clean] = sanitizeMenus([{...menu, childIcons: {...menu.childIcons, 已移除: '⭐'}}]);
    assert.deepEqual(clean, menu);
    const all = {前端: {}, 文档: {}, 内部: {}};
    const [visible] = publicMenus([clean], all, {前端: {}});
    assert.deepEqual(visible.children, ['前端']);
    assert.deepEqual(visible.childIcons, {前端: menu.childIcons.前端});
    assert.equal(publicMenus([clean], all, {})[0].childIcons, undefined);
    assert.deepEqual(clean, menu);
});
