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
