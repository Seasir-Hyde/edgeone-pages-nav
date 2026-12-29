import assert from 'node:assert/strict';
import test from 'node:test';
import { customIconType, defaultMenus, isIconifyId, publicMenus, sanitizeMenus, UNGROUPED_CATEGORY_ICON } from '../lib/nav-menus.js';
import { sanitizeCategories, validateImport } from '../lib/nav-config.js';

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

test('未关联菜单的分类保存自定义图标，旧分类回退到文件夹图标', () => {
    assert.equal(UNGROUPED_CATEGORY_ICON, 'folder');
    const custom = validateImport({categories: {未分组: {icon: 'star', links: []}}, menus: []});
    assert.equal(custom.ok, true);
    assert.equal(sanitizeCategories({未分组: {icon: 'star', links: []}}).未分组.icon, 'star');
    const invalid = validateImport({categories: {未分组: {icon: 'invalid icon', links: []}}, menus: []});
    assert.equal(invalid.reason, 'BAD_CATEGORY_ICON');
});

test('Iconify 标识支持多段图标集、数字和最长 160 个字符', () => {
    for (const icon of ['mdi:home', 'material-symbols:folder-open-rounded', 'fa6-solid:42-group', 'a:' + 'b'.repeat(158)]) {
        assert.equal(isIconifyId(icon), true);
        assert.equal(customIconType(icon), 'iconify');
    }
    assert.equal(isIconifyId(menu.childIcons.前端), false);
    assert.equal(customIconType(menu.childIcons.前端), 'image');
});

test('菜单和分类的 Iconify 标识随配置导入，访客只看到公开的关联图标', () => {
    const categories = {前端: [], 文档: [], 内部: {links: [], isHidden: true}};
    const menus = [{...menu, icon: 'lucide:rocket', childIcons: {前端: 'logos:vue', 文档: '书', 内部: 'mdi:lock'}}];
    const imported = validateImport(JSON.parse(JSON.stringify({categories, menus})));
    assert.equal(imported.ok, true);
    assert.deepEqual(imported.menus, menus);
    const [visible] = publicMenus(imported.menus, categories, {前端: [], 文档: []});
    assert.equal(visible.icon, 'lucide:rocket');
    assert.deepEqual(visible.childIcons, {前端: 'logos:vue', 文档: '书'});
});

test('拒绝格式错误、过长或冒用 URL 协议的 Iconify 标识', () => {
    for (const icon of [null, ['mdi:home'], 'mdi:', ':home', 'mdi:home:alt', 'MDI:Home', 'mdi: home',
        '-mdi:home', 'mdi:home-', 'mdi--light:home', 'mdi:home--alt', 'mdi:home_2', 'mdi:../home',
        'mdi:home?color=red', 'a:' + 'b'.repeat(159), 'javascript:foo', 'data:xxx', 'http:xxx',
        'https:xxx', 'blob:abc', 'file:icon', 'ftp:icon', 'vbscript:foo']) {
        assert.equal(isIconifyId(icon), false);
        assert.equal(sanitizeMenus([{...menu, icon}]), null);
        const menus = [{...menu, childIcons: {前端: icon}}];
        assert.equal(validateImport({categories: {前端: []}, menus}).reason, 'INVALID_MENUS');
    }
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
