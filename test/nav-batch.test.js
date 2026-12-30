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
    const panel = {}, button = {};
    const context = {
        document: {
            getElementById: id => id === 'delete-bookmarks' ? button : null,
            querySelectorAll: () => [panel],
        },
        history: {}, matchMedia: () => ({}), categories, isEditMode: true, isLoggedIn: true,
        customConfirm: async () => true,
    };
    const remove = runInNewContext(navigationScript + '\nfilterBookmarks = () => {}; removeBookmarks', context);
    return {context, categories, cards, keep, panel, remove};
}

// 从实际的复选框事件走到删除确认，搜索和全选共用同一组卡片。
function selectionPage() {
    const fields = {'search-input': {value: ''}};
    const events = {}, confirmations = [];
    function section(category, names) {
        const group = {dataset: {category}};
        const header = {matches: s => s === '.section-select', closest: () => group, setAttribute() {}};
        const cards = names.map(searchText => {
            const card = {searchText, hidden: false, querySelector: () => card.box};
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
    const docs = section('文档', ['教程', '示例']), empty = section('空分类', []);
    fields['sections-container'] = {
        children: [docs.group, empty.group], classList: {toggle() {}},
        addEventListener(type, fn) { events[type] = fn; },
        querySelectorAll(selector) { return this.children.flatMap(group => group.querySelectorAll(selector)); },
    };
    const filter = runInNewContext(navigationScript + '\ninitBookmarkSelection(); filterBookmarks(); filterBookmarks', {
        document: {getElementById: id => fields[id] ??= {}}, history: {}, matchMedia: () => ({}),
        ui: {}, currentEngine: 'site', isEditMode: true, isLoggedIn: true,
        customConfirm(message) { confirmations.push(message); return false; },
    });
    return {
        docs, empty, confirmations, all: fields['select-all-bookmarks'], remove: fields['delete-bookmarks'],
        clear: fields['clear-bookmarks'], count: fields['bookmark-count'],
        change(target, checked) { target.checked = checked; events.change({target}); },
        search(value) { fields['search-input'].value = value; filter(); },
    };
}

test('可以单选空分类，全选包含分类，取消单个书签后重新勾满也不会选中分类', async () => {
    const p = selectionPage();
    assert.equal(p.empty.header.disabled, false);
    p.change(p.empty.header, true);
    assert.equal(p.remove.disabled, false);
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

test('跨分类批量删除只保存一次，保留重复网址、私密书签和空分类', async () => {
    const {context, categories, cards, keep, panel, remove} = editor();
    const selected = [cards[0], cards[2]];
    let saves = 0;
    context.customConfirm = async message => {
        assert.match(message, /2 个书签/);
        return true;
    };
    context.saveDataToServer = async (_, data) => {
        saves++;
        assert.equal(panel.inert, true);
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
