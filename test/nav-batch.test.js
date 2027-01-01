import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { navigationScript } from '../lib/nav-interactions.js';

function editor() {
    const url = 'https://example.org/';
    const keep = {name: '保留', url, isPrivate: true};
    const categories = {
        A: {links: [{name: '旧书签', url}, keep]},
        B: {isHidden: true, links: [{name: '旧书签', url}]},
    };
    const cards = Object.values(categories).flatMap(group => group.links.map(bookmark => ({
        bookmark, isConnected: true, hidden: false,
        remove() { this.isConnected = false; },
    })));
    const panel = {}, label = {};
    const context = {
        document: {
            getElementById: id => id === 'batch-action-label' ? label : null,
            querySelectorAll: () => [panel],
        },
        history: {}, matchMedia: () => ({}), categories, isEditMode: true, isLoggedIn: true,
        customConfirm: async () => true,
    };
    const remove = runInNewContext(navigationScript + '\nfilterBookmarks = () => {}; removeBookmarks', context);
    return {context, categories, cards, keep, panel, label, remove};
}

// 从实际的复选框事件走到批量操作，搜索和全选共用同一组卡片。
function selectionPage(extraCategories = {}) {
    const fields = {'search-input': {value: ''}};
    const events = {}, confirmations = [], saves = [], messages = [];
    const state = {accept: false, saved: true};
    const document = Object.assign(new EventTarget(), {
        documentElement: {clientWidth: 360, clientHeight: 640},
        getElementById: id => fields[id] ??= {},
        querySelectorAll: () => [],
    });
    function button(id) {
        return fields[id] = {focus() { document.activeElement = this; }};
    }
    button('select-all-bookmarks');
    const toggle = Object.assign(button('batch-menu-toggle'), {
        setAttribute(name, value) { this[name] = value; },
        contains: () => false,
        parentElement: {getBoundingClientRect: () => ({top: 74, bottom: 126, left: 30, right: 330, width: 300})},
    });
    const items = ['clear-bookmarks', 'private-bookmarks', 'public-bookmarks', 'delete-bookmarks'].map(button);
    const menu = fields['batch-menu'] = {
        hidden: true, style: {}, contains: target => items.includes(target),
        getBoundingClientRect: () => ({width: 136, height: 197}),
        querySelectorAll: () => items.filter(item => !item.disabled),
        querySelector() { return this.querySelectorAll()[0]; },
    };
    const url = 'https://example.org/';
    const categories = {
        文档: {links: [{name: '教程', url}, {name: '示例', url, isPrivate: true}]},
        空分类: {links: []},
        ...extraCategories,
    };
    function section(category) {
        const group = {dataset: {category}};
        const header = {matches: s => s === '.section-select', closest: () => group, setAttribute() {}};
        const cards = categories[category].links.map(bookmark => {
            const card = {
                bookmark, searchText: bookmark.name, dataset: {isPrivate: String(!!bookmark.isPrivate)},
                isConnected: true, hidden: false, querySelector: () => card.box,
            };
            card.box = {matches: s => s === '.bookmark-select', closest: () => card};
            return card;
        });
        const visible = () => cards.filter(card => !card.hidden);
        group.querySelector = () => header;
        group.querySelectorAll = selector => ({
            '.bookmark': cards,
            '.bookmark:not([hidden])': visible(),
            '.bookmark:not([hidden]) .bookmark-select': visible().map(card => card.box),
            '.bookmark-select:checked': cards.map(card => card.box).filter(box => box.checked),
        })[selector];
        return {group, header, cards};
    }
    const groups = Object.keys(categories).map(section);
    fields['sections-container'] = {
        children: groups.map(item => item.group), classList: {toggle() {}},
        addEventListener(type, fn) { events[type] = fn; },
        querySelectorAll(selector) { return this.children.flatMap(group => group.querySelectorAll(selector)); },
    };
    const filter = runInNewContext(navigationScript + '\ninitBookmarkSelection(); filterBookmarks(); filterBookmarks', {
        document, window: new EventTarget(), AbortController, history: {}, matchMedia: () => ({}),
        ui: {}, currentEngine: 'site', isEditMode: true, isLoggedIn: true, categories,
        customConfirm(message) { confirmations.push(message); return state.accept; },
        saveDataToServer(_, data) { saves.push(structuredClone(data)); return state.saved; },
        NavUI: {success: message => messages.push(message)},
    });
    return {
        docs: groups[0], empty: groups[1], categories, state, confirmations, saves, messages, document, menu, toggle,
        all: fields['select-all-bookmarks'], remove: fields['delete-bookmarks'],
        makePrivate: fields['private-bookmarks'], makePublic: fields['public-bookmarks'],
        clear: fields['clear-bookmarks'], count: fields['bookmark-count'],
        key(key) {
            const target = document.activeElement;
            (target === toggle ? toggle : menu).onkeydown({key, target, preventDefault() {}});
        },
        change(target, checked) { target.checked = checked; events.change({target}); },
        search(value) { fields['search-input'].value = value; filter(); },
    };
}

test('勾选后才能展开批量操作，点击外部、再次点击入口或取消选择均收起', () => {
    const p = selectionPage();
    assert.equal(p.toggle.disabled, true);
    p.change(p.empty.header, true);
    assert.equal(p.toggle.disabled, false);
    p.toggle.onclick();
    assert.equal(p.menu.hidden, false);
    assert.equal(p.menu.style.top, '130px');
    assert.equal(p.menu.style.left, '194px');
    assert.equal(p.toggle['aria-expanded'], 'true');
    assert.equal(p.document.activeElement, p.clear);
    p.document.dispatchEvent(new Event('pointerdown'));
    assert.equal(p.menu.hidden, true);
    assert.equal(p.toggle['aria-expanded'], 'false');
    p.toggle.onclick();
    p.toggle.onclick();
    assert.equal(p.menu.hidden, true);
    p.toggle.onclick();
    p.clear.onclick();
    assert.equal(p.menu.hidden, true);
    assert.equal(p.document.activeElement, p.all);
    assert.equal(p.toggle.disabled, true);
    assert.equal(p.confirmations.length, 0);
});

test('方向键跳过不可用的私密操作，弹出确认前收起菜单，取消后可再次操作', async () => {
    const p = selectionPage();
    p.change(p.docs.cards[0].box, true);
    p.toggle.focus();
    p.key('ArrowUp');
    assert.equal(p.document.activeElement, p.remove);
    p.key('ArrowUp');
    assert.equal(p.document.activeElement, p.makePrivate);
    p.key('ArrowDown');
    assert.equal(p.document.activeElement, p.remove);
    p.key('ArrowDown');
    assert.equal(p.document.activeElement, p.clear);
    p.key('End');
    assert.equal(p.document.activeElement, p.remove);
    const pending = p.remove.onclick();
    assert.equal(p.menu.hidden, true);
    assert.equal(p.document.activeElement, p.toggle);
    await pending;
    assert.equal(p.docs.cards[0].box.checked, true);
    p.key('ArrowDown');
    assert.equal(p.menu.hidden, false);
    p.key('ArrowDown');
    await p.makePrivate.onclick();
    assert.equal(p.menu.hidden, true);
    assert.equal(p.confirmations.length, 2);
    assert.equal(p.saves.length, 0);
});

test('可以单选空分类，全选包含分类，取消单个书签后重新勾满也不会选中分类', async () => {
    const p = selectionPage();
    assert.equal(p.empty.header.disabled, false);
    p.change(p.empty.header, true);
    assert.equal(p.remove.disabled, false);
    assert.equal(p.makePrivate.disabled, true);
    assert.equal(p.makePublic.disabled, true);
    await p.remove.onclick();
    assert.match(p.confirmations[0], /1 个空分类/);
    p.all.checked = true;
    p.all.onchange();
    assert.match(p.count.textContent, /2 个分类、2 个书签/);
    p.change(p.docs.cards[0].box, false);
    p.change(p.docs.cards[0].box, true);
    assert.equal(p.docs.header.indeterminate, true);
    assert.match(p.count.textContent, /1 个分类、2 个书签/);
    p.clear.onclick();
    assert.equal(p.remove.disabled, true);
    assert.equal(p.empty.header.checked, false);
});

test('搜索取消整类选择，清空搜索后全选结果仍只删除书签', async () => {
    const p = selectionPage();
    p.change(p.docs.header, true);
    assert.match(p.count.textContent, /1 个分类、2 个书签/);
    p.search('教程');
    await p.remove.onclick();
    assert.match(p.confirmations[0], /1 个书签.*分类会保留/);
    p.search('文档');
    p.all.checked = true;
    p.all.onchange();
    assert.equal(p.docs.header.checked, true);
    p.search('');
    assert.equal(p.docs.header.indeterminate, true);
    await p.remove.onclick();
    assert.match(p.confirmations[1], /2 个书签.*分类会保留/);
});

test('跨分类全选搜索结果后可连续设为私密和取消，每次只提交一次，保留分类和同网址未选项', async () => {
    const url = 'https://example.org/';
    const p = selectionPage({隐藏: {isHidden: true, links: [{name: '教程', url}, {name: '其他', url}]}});
    p.state.accept = true;
    p.search('教程');
    p.all.checked = true;
    p.all.onchange();
    const expected = structuredClone(p.categories);
    const card = p.docs.cards[0];
    for (const [index, isPrivate] of [true, false].entries()) {
        assert.equal(p.makePrivate.disabled, !isPrivate);
        assert.equal(p.makePublic.disabled, isPrivate);
        const button = isPrivate ? p.makePrivate : p.makePublic;
        await Promise.all([button.onclick(), button.onclick()]);
        assert.equal(p.confirmations.length, index + 1);
        assert.match(p.confirmations[index], /2 个书签/);
        expected.文档.links[0].isPrivate = expected.隐藏.links[0].isPrivate = isPrivate;
        assert.equal(p.saves.length, index + 1);
        assert.deepEqual(p.saves[index], {categories: expected});
        assert.equal(card.bookmark, p.categories.文档.links[0]);
        assert.equal(card.bookmark.isPrivate, isPrivate);
        assert.equal(String(card.dataset.isPrivate), String(isPrivate));
        assert.equal(card.box.checked, true);
        assert.match(p.messages[index], /2 个书签/);
    }
});

test('混选时只确认实际取消私密的数量，取消或保存失败保留勾选和原状态', async () => {
    const p = selectionPage();
    const expected = structuredClone(p.categories);
    const card = p.docs.cards[1];
    p.change(p.docs.header, true);
    assert.equal(p.makePrivate.disabled, false);
    assert.equal(p.makePublic.disabled, false);
    await p.makePublic.onclick();
    assert.match(p.confirmations[0], /1 个书签/);
    assert.match(p.confirmations[0], /访客/);
    assert.equal(p.saves.length, 0);
    p.state.accept = true;
    p.state.saved = false;
    await p.makePublic.onclick();
    assert.equal(p.saves.length, 1);
    assert.deepEqual(p.categories, expected);
    assert.equal(card.bookmark, p.categories.文档.links[1]);
    assert.equal(String(card.dataset.isPrivate), 'true');
    assert.equal(card.box.checked, true);
    assert.equal(p.messages.length, 0);
    p.state.saved = true;
    await p.makePublic.onclick();
    assert.equal(p.saves.length, 2);
    expected.文档.links[1].isPrivate = false;
    assert.deepEqual(p.saves[1], {categories: expected});
    assert.equal(p.makePublic.disabled, true);
});

test('等待取消私密确认时搜索结果变化，不公开已经不可见的书签', async () => {
    const p = selectionPage();
    const card = p.docs.cards[1];
    p.change(card.box, true);
    p.state.accept = true;
    const pending = p.makePublic.onclick();
    p.search('教程');
    await pending;
    assert.equal(p.saves.length, 0);
    assert.equal(card.bookmark.isPrivate, true);
});

test('等待确认时卡片绑定到同网址的新书签，停止整批修改', async () => {
    const p = selectionPage();
    p.state.accept = true;
    p.change(p.docs.header, true);
    const pending = p.makePublic.onclick();
    const card = p.docs.cards[1];
    card.bookmark = p.categories.文档.links[1] = {...card.bookmark, name: '替换后的书签'};
    await pending;
    assert.equal(p.saves.length, 0);
    assert.equal(card.bookmark.isPrivate, true);
});

test('跨分类批量删除只保存一次，保留重复网址、私密书签和空分类', async () => {
    const {context, categories, cards, keep, panel, label, remove} = editor();
    const selected = [cards[0], cards[2]];
    let saves = 0;
    context.customConfirm = async message => {
        assert.match(message, /2 个书签/);
        return true;
    };
    context.saveDataToServer = async (_, data) => {
        saves++;
        assert.equal(panel.inert, true);
        assert.equal(label.textContent, '删除中…');
        assert.equal(categories.A.links.length, 2);
        assert.deepEqual(Object.keys(data), ['categories']);
        assert.deepEqual(data.categories.A.links, [keep]);
        assert.equal(data.categories.B.links.length, 0);
        assert.equal(data.categories.B.isHidden, true);
        return true;
    };
    await Promise.all([remove(selected, true), remove(selected, true)]);
    assert.equal(saves, 1);
    assert.equal(panel.inert, false);
    assert.equal(label.textContent, '批量操作');
    assert.deepEqual(cards.map(card => card.isConnected), [false, true, false]);
    assert.deepEqual(categories.A.links, [keep]);
    assert.equal(categories.B.links.length, 0);
});

test('确认期间分类有新增书签时停止整批删除', async () => {
    const {context, categories, cards, remove} = editor();
    const group = {dataset: {category: 'A'}, isConnected: true, categorySelected: true};
    context.customConfirm = async () => {
        categories.A.links.push({name: '新增', url: 'https://new.example.org/'});
        return true;
    };
    context.saveDataToServer = () => assert.fail('不能删除未确认的书签');
    await remove(cards, true, [group]);
    assert.equal(categories.A.links.length, 3);
    assert.equal(categories.B.links.length, 1);
    assert.ok(cards.every(card => card.isConnected));
});

test('取消、选项已隐藏或退出编辑时不提交，保存失败保留原数据并允许重试', async () => {
    const {context, categories, cards, panel, remove} = editor();
    const original = structuredClone(categories);
    let saves = 0;
    context.saveDataToServer = async () => ++saves > 1;
    context.customConfirm = async () => false;
    await remove(cards, true);
    context.customConfirm = async () => true;
    cards[1].hidden = true;
    await remove(cards, true);
    cards[1].hidden = false;
    context.isEditMode = false;
    await remove(cards, true);
    assert.equal(saves, 0);
    context.isEditMode = true;
    await remove(cards, true);
    assert.equal(saves, 1);
    assert.equal(panel.inert, false);
    assert.deepEqual(categories, original);
    assert.ok(cards.every(card => card.isConnected));
    await remove(cards, true);
    assert.equal(saves, 2);
    assert.ok(cards.every(card => !card.isConnected));
});
