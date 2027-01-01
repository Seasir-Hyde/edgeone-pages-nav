import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { runInNewContext } from 'node:vm';
import { validateImport } from '../lib/nav-config.js';
import { onRequest } from '../lib/nav-worker.js';

// 执行实际首页脚本、校验和保存流程，替换浏览器绘制和网络响应。
const env = {CARD_ORDER: {get: async () => null}, ADMIN_PASSWORD: 'test-password', JWT_SECRET: 'x'.repeat(32)};
const html = await (await onRequest({request: new Request('https://nav.example/'), env})).text();
const scriptPath = html.match(/<script defer src="(\/api\/nav-app-[^"]+)"><\/script>/)[1];
const script = await (await onRequest({request: new Request('https://nav.example' + scriptPath), env})).text();
const original = {category: 'A', name: '旧书签', url: 'https://same.example/', isDirect: true};
const other = {...original, name: '同网址'};
const fail = () => Response.json({error: 'SAVE_FAILED'}, {status: 500});

function categoryPage(reduced = false) {
    const jumps = [];
    const container = {
        children: [], classList: {toggle() {}}, addEventListener() {},
        replaceChildren() { this.children = []; },
        appendChild(section) { this.children.push(section); },
    };
    const fields = {'sections-container': container, 'search-input': {value: ''}, 'add-category-container': {}};
    let observer;
    const page = runInNewContext(script + `
        isEditMode = isLoggedIn = true;
        currentEngine = 'site';
        categories.音乐网站 = {links: []};
        categories.小说听说 = {links: []};
        sidebarMenus = [{id: 'media', name: '影音', children: ['音乐网站', '小说听说']}];
        buildCategorySection = category => ({section: {
            id: sectionId(category), dataset: {category},
            scrollIntoView(options) { jump(category, options); }
        }});
        fillCategoryCards = async () => {};
        updateSelection = () => {};
        ({renderCategories, selectCategory, ui, ALL_GROUPS})
    `, {
        jump(category, {behavior, block}) { jumps.push([category, behavior, block]); },
        history: {}, window: {scrollTo({top}) { jumps.push(top); }},
        matchMedia: () => ({matches: reduced}), localStorage: {getItem: () => null},
        document: {
            addEventListener() {},
            getElementById: id => fields[id] ?? container.children.find(group => group.id === id) ?? {},
        },
        getComputedStyle: () => ({scrollMarginTop: '128px'}),
        IntersectionObserver: class {
            constructor(callback, options) { observer = this; this.callback = callback; this.margin = options.rootMargin; }
            observe() {}
            disconnect() {}
        },
    });
    return {...page, jumps, report(changes) {
        assert.equal(observer.margin, '-128px 0px 0px');
        observer.callback(changes.map(([index, isIntersecting]) => ({
            target: index === 'start' ? fields['add-category-container'] : container.children[index], isIntersecting,
        })), observer);
    }};
}

test('编辑模式首次点击按实际高度定位，下一分类进入视口时不抢走高亮', async () => {
    assert.match(html, /body:not\(\.edit-mode\) \.section\s*\{[^}]*content-visibility:\s*auto/);
    const p = categoryPage();
    await p.renderCategories();
    p.selectCategory(p.ui.groups[0].children[0]);
    assert.deepEqual(p.jumps, [['音乐网站', 'smooth', 'start']]);
    p.report([[0, true]]);
    p.report([[1, true]]);
    assert.equal(p.ui.selected, '音乐网站');
    p.report([[0, false]]);
    assert.equal(p.ui.selected, '小说听说');
    p.report([[0, true]]);
    assert.equal(p.ui.selected, '音乐网站');
    p.selectCategory(p.ALL_GROUPS);
    p.report([['start', true]]);
    assert.equal(p.ui.selected, p.ALL_GROUPS);
    assert.equal(p.jumps.at(-1), 0);
});

test('分类分批挂载时只执行当前渲染的最后一次点击，减少动态效果时直接定位', async () => {
    const p = categoryPage(true);
    const previous = p.renderCategories();
    p.selectCategory('小说听说');
    const current = p.renderCategories();
    p.selectCategory('小说听说');
    p.selectCategory('音乐网站');
    assert.deepEqual(p.jumps, []);
    await Promise.all([previous, current]);
    assert.deepEqual(p.jumps, [['音乐网站', 'instant', 'start']]);
    assert.equal(p.ui.selected, '音乐网站');
});

function cardMenuPage() {
    const window = new EventTarget();
    const actions = [];
    const menu = Object.assign(new EventTarget(), {
        hidden: true, style: {},
        getBoundingClientRect() { return this.hidden ? {width: 0, height: 0} : {width: 112, height: 72}; },
        querySelector: () => ({focus() {}}),
        contains: () => false,
        closest() { return {matches: selector => selector === this.action}; },
        click(action) { this.action = action; this.dispatchEvent(new Event('click')); },
    });
    const document = Object.assign(new EventTarget(), {
        documentElement: {clientWidth: 360, clientHeight: 640},
        getElementById: id => id === 'card-menu' ? menu : {},
    });
    const toggle = runInNewContext(script + `
        isEditMode = true;
        showEditDialog = link => actions.push(link);
        removeBookmarks = ([card]) => actions.push(card);
        toggleCardMenu
    `, {window, document, actions, AbortController, history: {}, matchMedia: () => ({}), localStorage: {getItem: () => null}});
    function trigger(bookmark, left, top) {
        return {
            card: {bookmark}, left, top, focus() {}, contains: () => false,
            closest() { return this.card; },
            setAttribute(name, value) { this[name] = value; },
            getBoundingClientRect() {
                return {left: this.left, top: this.top, right: this.left + 30, bottom: this.top + 30, width: 30};
            },
        };
    }
    return {window, document, menu, toggle, trigger, actions};
}

test('操作菜单独立于分类容器，靠右下角向上展开，滚动和缩放时保持在视口内', () => {
    assert.ok(html.indexOf('id="card-menu"') > html.indexOf('</main>'));
    const {window, document, menu, toggle, trigger} = cardMenuPage();
    const button = trigger(original, 328, 600);
    toggle(button);
    assert.deepEqual(menu.style, {left: '240px', top: '524px'});
    button.top = 120;
    window.dispatchEvent(new Event('scroll'));
    assert.equal(menu.style.top, '154px');
    button.left = 4;
    document.documentElement.clientWidth = 320;
    window.dispatchEvent(new Event('resize'));
    assert.equal(menu.style.left, '8px');
    button.top = -32;
    window.dispatchEvent(new Event('scroll'));
    assert.equal(menu.hidden, true);
    assert.equal(button['aria-expanded'], 'false');
});

test('切换操作菜单只编辑或删除当前卡片，再次点击或按下菜单外部时收起', () => {
    const {document, menu, toggle, trigger, actions} = cardMenuPage();
    const first = trigger(original, 100, 120), second = trigger(other, 240, 120);
    toggle(first);
    toggle(second);
    assert.equal(first['aria-expanded'], 'false');
    assert.equal(second['aria-expanded'], 'true');
    menu.click('.menu-edit');
    assert.equal(menu.hidden, true);
    toggle(first);
    menu.click('.menu-delete');
    assert.deepEqual(actions, [other, first.card]);
    toggle(first);
    toggle(first);
    assert.equal(menu.hidden, true);
    toggle(second);
    document.dispatchEvent(new Event('pointerdown'));
    assert.equal(menu.hidden, true);
});

function editor(links = [], overrides = {}) {
    const requests = [], confirmations = [], replies = [], renders = [], alerts = [];
    const panel = {};
    const initial = {
        categories: {A: {links}, B: {links: [], isHidden: true}},
        menus: [{id: 'tools', name: '工具', icon: 'folder', children: ['A'], childIcons: {A: 'bolt'}}],
        rev: 'initial',
        ...overrides,
    };
    const page = runInNewContext(script + `
        isEditMode = isLoggedIn = true;
        ui = {canWriteLinks: true, editing: true};
        confirmedLinks = structuredClone(initial);
        activeCategory = 'A';
        renderCategories = () => renders.push('categories');
        renderCategoryGrid = name => renders.push(name);
        renderCategoryButtons = () => renders.push('sidebar');
        renderSort = () => renders.push('sort');
        filterBookmarks = () => renders.push('filter');
        displayLinks(confirmedLinks);
        renderSidebarMenus(Object.keys(categories));
        renders.length = 0;
        ({ui, categories, showAddDialog, showEditDialog, addCategory, editCategory, saveCategory,
          moveCategory, toggleCategoryHidden, deleteCategory, commitCategoryOrder, saveCardOrder, removeBookmarks,
          submit: () => saveBookmark({...ui.bookmark}),
          snapshot: () => structuredClone({categories, sidebarMenus, activeCategory, confirmedLinks})})
    `, {
        initial, renders, structuredClone, AbortSignal, window: {}, history: {}, matchMedia: () => ({}),
        document: {
            getElementById: () => ({}), addEventListener() {}, querySelectorAll: () => [panel],
            body: {classList: {toggle() {}}},
        },
        localStorage: {getItem: () => 'test'}, setTimeout() {},
        NavUI: {
            validateImport, alert: message => alerts.push(message),
            confirm: message => { confirmations.push(message); return page.accept; },
        },
        async fetch(url, options) {
            if (url === '/api/validateToken') return new Response();
            assert.equal(url, '/api/saveData');
            requests.push(JSON.parse(options.body));
            return replies.length ? replies.shift() : Response.json({success: true, rev: 'saved-' + requests.length});
        },
    });
    return Object.assign(page, {requests, confirmations, replies, renders, alerts, panel, accept: true});
}

test('省略协议时必须先确认，取消保留地址，确认后保留路径、查询和片段', async () => {
    const p = editor();
    p.showAddDialog('A');
    Object.assign(p.ui.bookmark, {name: '示例', url: 'example.invalid/path?q=a#b'});
    p.accept = false;
    await p.submit();
    assert.ok(p.confirmations[0].includes('https://example.invalid/path?q=a#b'));
    assert.equal(p.ui.bookmark.url, 'example.invalid/path?q=a#b');
    assert.equal(p.ui.editError.field, 'url');
    assert.equal(p.requests.length, 0);
    p.accept = true;
    await p.submit();
    assert.equal(p.ui.bookmark, null);
    assert.equal(p.requests[0].categories.A.links[0].url, 'https://example.invalid/path?q=a#b');
    assert.deepEqual(p.snapshot().categories, p.requests[0].categories);
});

test('错误地址、空名称和超长名称不会提交或误补协议', async () => {
    const p = editor();
    p.showAddDialog('A');
    p.ui.bookmark.name = '示例';
    for (const url of ['', 'javascript:alert(1)', 'ftp://example.org', '/relative', 'https://', 'bad host.com', 'host.example:65536']) {
        p.ui.bookmark.url = url;
        await p.submit();
        assert.equal(p.ui.editError.field, 'url', url);
    }
    for (const name of ['  ', '长'.repeat(121)]) {
        Object.assign(p.ui.bookmark, {name, url: 'https://valid.example/'});
        await p.submit();
        assert.equal(p.ui.editError.field, 'name');
    }
    assert.deepEqual(p.requests, []);
    assert.deepEqual(p.confirmations, []);
    assert.deepEqual(p.renders, []);
});

test('首次保存 422 保留表单，下一次新增仅包含合法书签', async () => {
    const p = editor();
    const before = p.snapshot();
    p.showAddDialog('A');
    Object.assign(p.ui.bookmark, {name: '未保存', url: 'example.invalid', tips: '保留描述', isPrivate: true});
    p.replies.push(Response.json({error: 'INVALID_DATA', detail: 'BAD_URL_FORMAT'}, {status: 422}));
    await p.submit();
    assert.equal(p.ui.bookmark.url, 'https://example.invalid');
    assert.equal(p.ui.bookmark.tips, '保留描述');
    assert.equal(p.ui.bookmark.isPrivate, true);
    assert.equal(p.ui.editError.field, 'url');
    assert.deepEqual(p.snapshot(), before);
    assert.deepEqual(p.renders, []);
    p.showAddDialog('A');
    Object.assign(p.ui.bookmark, {name: '新书签', url: 'http://valid.example/'});
    await p.submit();
    assert.equal(p.requests.length, 2);
    assert.deepEqual(p.requests[1].categories.A.links.map(link => link.url), ['http://valid.example/']);
    assert.deepEqual(p.snapshot().categories, p.snapshot().confirmedLinks.categories);
    assert.equal(p.ui.bookmark, null);
});

test('跨分类编辑只在成功后替换原书签，网络失败可在同一表单重试', async () => {
    const p = editor([original, other]);
    const before = p.snapshot();
    const link = p.categories.A.links[0];
    p.showEditDialog(link);
    Object.assign(p.ui.bookmark, {name: '更新', category: 'B'});
    let reject;
    p.replies.push(new Promise((_, fail) => { reject = fail; }));
    const saving = p.submit();
    await setImmediate();
    assert.equal(p.panel.inert, true);
    assert.deepEqual(p.snapshot(), before);
    assert.deepEqual(p.renders, []);
    assert.equal(p.ui.bookmark.name, '更新');
    reject(new Error('网络中断'));
    await saving;
    assert.equal(p.panel.inert, false);
    assert.equal(p.categories.A.links[0], link);
    assert.deepEqual(p.snapshot(), before);
    assert.match(p.ui.editError.message, /失败/);
    await p.submit();
    assert.deepEqual(p.requests[0], p.requests[1]);
    assert.deepEqual(p.snapshot().categories.A.links, [other]);
    assert.equal(p.categories.B.links[0].isDirect, true);
    assert.equal(p.ui.bookmark, null);
    assert.deepEqual(p.renders, ['A', 'B', 'sidebar']);
});

test('未关联分类只换图标不改名，失败可重试，成功后只更新侧栏图标', async () => {
    const p = editor([original]);
    const before = p.snapshot();
    await p.editCategory('B', {iconOnly: true});
    assert.equal(p.ui.categoryDraft.icon, 'folder');
    p.panel.inert = true; // 手机侧栏已打开
    p.ui.categoryDraft.icon = '🌏';
    p.replies.push(fail());
    await p.saveCategory();
    assert.match(p.ui.editError.message, /失败/);
    assert.equal(p.ui.categoryDraft.icon, '🌏');
    assert.equal(p.ui.ungroupedIcons.B, 'folder');
    assert.equal(p.panel.inert, true);
    assert.deepEqual(p.snapshot(), before);

    await p.saveCategory();
    assert.equal(p.ui.categoryDraft, null);
    assert.equal(p.ui.ungroupedIcons.B, '🌏');
    assert.equal(p.panel.inert, true);
    assert.deepEqual(p.requests[1], {categories: {...before.categories, B: {...before.categories.B, icon: '🌏'}}});
    assert.deepEqual(p.snapshot().sidebarMenus, before.sidebarMenus);
    assert.deepEqual(p.renders, []);
    await p.editCategory('B');
    assert.equal(p.ui.categoryDraft.icon, '🌏');
    await p.saveCategory();
    assert.equal(p.requests.length, 2);
});

test('从分类标题只换图标时保留书签引用和菜单专属图标，真正重名仍被拦截', async () => {
    const p = editor([original]);
    const links = p.categories.A.links;
    await p.editCategory('A');
    p.ui.categoryDraft.icon = 'star';
    await p.saveCategory();
    assert.equal(p.categories.A.icon, 'star');
    assert.equal(p.categories.A.links, links);
    assert.equal(p.requests[0].menus, undefined);
    assert.equal(p.snapshot().sidebarMenus[0].childIcons.A, 'bolt');
    await p.editCategory('A');
    p.ui.categoryDraft.name = 'B';
    await p.saveCategory();
    assert.match(p.ui.editError.message, /已存在/);
    assert.equal(p.requests.length, 1);
});

test('分类新增、改名失败保留名称，重试时同步更新菜单、图标、书签和选中项', async () => {
    const p = editor([original]);
    const before = p.snapshot();
    await p.addCategory();
    p.ui.categoryDraft.name = 'B';
    await p.saveCategory();
    assert.match(p.ui.editError.message, /已存在/);
    assert.deepEqual(p.requests, []);
    p.ui.categoryDraft.name = '新增';
    p.replies.push(fail());
    await p.saveCategory();
    assert.equal(p.ui.categoryDraft.name, '新增');
    assert.deepEqual(p.snapshot(), before);
    await p.editCategory('A');
    p.ui.categoryDraft.name = '改名';
    p.replies.push(fail());
    await p.saveCategory();
    assert.equal(p.ui.categoryDraft.name, '改名');
    assert.deepEqual(p.renders, []);
    assert.deepEqual(p.snapshot(), before);
    await p.saveCategory();
    const {categories, sidebarMenus, activeCategory} = p.snapshot();
    assert.deepEqual(Object.keys(categories), ['改名', 'B']);
    assert.equal(categories.改名.links[0].category, '改名');
    assert.equal(activeCategory, '改名');
    assert.deepEqual(sidebarMenus[0].children, ['改名']);
    assert.deepEqual(sidebarMenus[0].childIcons, {改名: 'bolt'});
    assert.equal(p.ui.categoryDraft, null);
});

test('删除、隐藏、上下移、置顶和拖动分类失败不改变顺序、可见性或菜单', async () => {
    const p = editor([original]);
    const before = p.snapshot();
    const list = {querySelectorAll: () => ['B', 'A'].map(target => ({dataset: {target}}))};
    for (const change of [
        () => p.deleteCategory('A'), () => p.toggleCategoryHidden('A', true),
        () => p.moveCategory('A', 1), () => p.moveCategory('B', 'top'),
        () => { p.ui.sort = true; return p.commitCategoryOrder(list); },
    ]) {
        p.replies.push(fail());
        await change();
        assert.deepEqual(p.snapshot(), before);
        assert.deepEqual(Object.keys(p.categories), ['A', 'B']);
    }
    assert.equal(p.alerts.length, 5);
    assert.deepEqual(p.renders, ['sort']);
    await p.commitCategoryOrder(list);
    assert.deepEqual(Object.keys(p.categories), ['B', 'A']);
    await p.deleteCategory('A');
    assert.deepEqual(Object.keys(p.categories), ['B']);
    assert.deepEqual(p.snapshot().sidebarMenus[0].children, []);
    assert.equal(p.snapshot().sidebarMenus[0].childIcons, undefined);
});

test('批量删除分类、空分类和其他书签失败可重试，菜单和图标一并保存', async () => {
    const keep = {...other, category: 'C'};
    const menu = {id: 'tools', name: '工具', icon: 'folder'};
    const p = editor([], {
        categories: {
            A: {links: [original]}, B: {links: [], isHidden: true},
            C: {links: [{...original, category: 'C'}, keep]},
        },
        menus: [{...menu, children: ['A', 'C', 'B', '网盘搜索'], childIcons: {A: 'bolt', B: 'home', C: 'star'}}],
    });
    const before = p.snapshot();
    const node = {isConnected: true, remove() { this.isConnected = false; }};
    const groups = ['A', 'B'].map(category => ({...node, dataset: {category}, categorySelected: true}));
    const cards = ['A', 'C'].map(name => ({...node, bookmark: p.categories[name].links[0]}));
    const expected = {
        categories: {C: {links: [keep]}},
        menus: [{...menu, children: ['C', '网盘搜索'], childIcons: {C: 'star'}}],
    };

    p.replies.push(fail());
    await p.removeBookmarks(cards, true, groups);
    assert.deepEqual(p.requests, [expected]);
    assert.deepEqual(p.snapshot(), before);
    assert.ok([...cards, ...groups].every(item => item.isConnected));
    assert.deepEqual(p.renders, []);

    await p.removeBookmarks(cards, true, groups);
    assert.deepEqual(p.requests, [expected, expected]);
    const {categories, sidebarMenus, confirmedLinks} = p.snapshot();
    assert.deepEqual({categories, menus: sidebarMenus}, expected);
    assert.deepEqual(confirmedLinks, {...expected, rev: 'saved-2'});
    assert.ok([...cards, ...groups].every(item => !item.isConnected));
    assert.deepEqual(p.renders, ['sidebar']);
});

test('跨分类拖拽失败复位卡片，重试后移动目标对象并保留同网址书签', async () => {
    const p = editor([original, other]);
    const before = p.snapshot();
    const card = {bookmark: p.categories.A.links[0], isConnected: true};
    const sibling = {};
    const restored = [];
    const parent = {isConnected: true, insertBefore: (...args) => restored.push(args)};
    const start = {category: 'A', index: 0, before: sibling, parent};
    card.closest = () => ({dataset: {category: 'B'}, querySelectorAll: () => [card]});
    p.replies.push(fail());
    await p.saveCardOrder(card, start);
    assert.deepEqual(restored, [[card, sibling]]);
    assert.deepEqual(p.snapshot(), before);
    assert.equal(card.bookmark, p.categories.A.links[0]);
    await p.saveCardOrder(card, start);
    assert.equal(card.bookmark.category, 'B');
    assert.equal(card.bookmark, p.categories.B.links[0]);
    assert.deepEqual(p.snapshot().categories.A.links, [other]);
});
