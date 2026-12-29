import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { runInNewContext } from 'node:vm';
import { validateImport } from '../lib/nav-config.js';
import { onRequest } from '../lib/nav-worker.js';

const origin = 'https://nav.example';
const env = {CARD_ORDER: {get: async () => null}, ADMIN_PASSWORD: 'test-password', JWT_SECRET: 'x'.repeat(32)};
const get = async path => (await onRequest({request: new Request(origin + path), env})).text();
const html = await get('/');
const script = await get(html.match(/<script defer src="(\/api\/nav-app-[^"]+)"><\/script>/)[1]);

function element(tag) {
    return {
        tag, children: [], dataset: {}, isConnected: true, classList: {add() {}, remove() {}, toggle() {}},
        addEventListener() {},
        get childElementCount() { return this.children.length; },
        get firstElementChild() { return this.children[0] ?? null; },
        get lastElementChild() { return this.children.at(-1) ?? null; },
        get nextElementSibling() { return this.parent.children[this.parent.children.indexOf(this) + 1] ?? null; },
        querySelector(selector) { return this.children.find(child => child.className?.split(' ').includes(selector.slice(1))); },
        setAttribute(name, value) { this[name] = value; },
        removeAttribute(name) { delete this[name]; },
        appendChild(child) { child.parent = this; this.children.push(child); },
        append(...children) { children.filter(child => typeof child !== 'string').forEach(child => this.appendChild(child)); },
        replaceChildren(...children) { this.children = []; this.append(...children); },
        insertBefore(child, next) {
            if (child.parent) child.remove();
            child.parent = this;
            this.children.splice(next ? this.children.indexOf(next) : this.children.length, 0, child);
        },
        remove() { this.parent.children.splice(this.parent.children.indexOf(this), 1); },
        replaceWith(child) { this.parent.children.splice(this.parent.children.indexOf(this), 1, child); },
    };
}

test('登录刷新补入私密书签时保留已显示和加载中的图标，不重播入场动画', async () => {
    const link = {name: '公开', url: 'https://public.example/'};
    const privateLink = {name: '私密', url: 'https://private.example/', isPrivate: true};
    const boot = {categories: {
        常用: {links: [link, link, {...link, icon: 'https://img.example/old.png'}]},
        已删除: {links: [link]},
    }, menus: []};
    const full = {rev: 'rev-1', menus: [], categories: {
        隐藏: {isHidden: true, links: [privateLink]},
        常用: {links: [link, privateLink, link, {...link, icon: 'https://img.example/new.png'}]},
    }};
    const sections = element('div');
    const fields = {'sections-container': sections, 'search-input': {value: ''}};
    const cards = () => sections.children.flatMap(section => section.querySelector('.card-container').children);
    sections.querySelectorAll = cards;
    const client = runInNewContext(script + `
        initPublicNavigation = () => { currentEngine = 'site'; };
        pullThemeFromKv = () => {};
        initPublicPage();
        ({checkLoginStatusAndLoad, selectCategory, ui})
    `, {
        window: {__NAV_BOOTSTRAP__: boot, scheduler: {async yield() {}}}, history: {replaceState() {}},
        matchMedia: () => ({matches: false}),
        document: {
            createElement: element, getElementById: id => fields[id] ?? element('div'),
            addEventListener() {}, body: element('body'),
        },
        localStorage: {getItem: key => key === 'authToken' ? 'Bearer test' : null},
        NavUI: {validateImport}, URL, location: new URL(origin), structuredClone, AbortSignal,
        setTimeout() {}, clearTimeout() {},
        fetch: async path => path === '/api/validateToken' ? Response.json({valid: true})
            : Response.json(full, {headers: {'X-Nav-Scope': 'full'}}),
    });
    await setImmediate();
    const images = () => cards().map(card => card.firstElementChild.firstElementChild);
    const [loaded, pending, changed] = images();
    loaded.onload();
    const pendingLoad = pending.onload;
    let animations = 0;
    cards()[0].animate = () => animations++;
    await client.checkLoginStatusAndLoad();
    await setImmediate();

    assert.equal(client.ui.canWriteLinks, true);
    assert.deepEqual(sections.children.map(section => section.dataset.category), ['隐藏', '常用']);
    assert.deepEqual(cards().map(card => card.dataset.url), [privateLink.url, link.url, privateLink.url, link.url, link.url]);
    assert.equal(images()[1], loaded);
    assert.equal(images()[3], pending);
    assert.equal(pending.onload, pendingLoad);
    assert.notEqual(images()[4], changed);
    assert.equal(animations, 0);
    client.selectCategory('常用');
    assert.equal(animations, 1);
});

// 运行首页实际的 createCard，只模拟视口变化、图片事件和时钟，不发出网络请求。
function page(direct = '') {
    const observers = new Map(), timers = new Map();
    const createCard = runInNewContext(script + '\ncreateCard', {
        window: {__ICON_API_DIRECT__: direct}, URL, location: new URL(origin),
        document: {createElement: element, getElementById: () => ({}), addEventListener() {}, body: element('body')},
        history: {}, matchMedia: () => ({matches: true}), localStorage: {getItem: () => null},
        IntersectionObserver: class {
            constructor(callback) { this.callback = callback; }
            observe(node) { observers.set(node, this.callback); }
            unobserve(node) { observers.delete(node); }
        },
        setTimeout(fn, delay) { timers.set(fn, delay); return fn; },
        clearTimeout(fn) { timers.delete(fn); },
    });
    function card(url, icon) {
        const [wrap] = createCard({url, icon, name: '示例'}).children;
        return {
            img: wrap.children[0],
            visible(isIntersecting) { observers.get(wrap)?.([{target: wrap, isIntersecting}]); },
            spinning: () => wrap.children.some(child => child.innerHTML?.includes('icon-spinner')),
        };
    }
    return {card, timers};
}

test('代理图标参数不含明文 http，解码后完整保留中文、分隔符和嵌套网址', () => {
    const source = 'https://site.example/中文?a=1&next=http://other.example/?q=图标+1&b=%26#页';
    const direct = 'https://icons.example/get?url=';
    for (const key of ['url', 'src']) {
        const p = page(key === 'src' ? direct : '');
        const item = key === 'src' ? p.card('https://site.example/', source) : p.card(source);
        item.visible(true);
        const request = new URL(item.img.src, origin);
        assert.equal(request.origin + request.pathname, origin + '/api/icon');
        assert.doesNotMatch(request.search, /http/i);
        assert.equal(request.searchParams.get(key), source);
    }
    const external = page(direct).card(source);
    external.visible(true);
    assert.equal(external.img.src, direct + encodeURIComponent(source));
});

test('代理限四个并发，跳过已离开视口的排队图标，超时、成功和失败都释放名额', () => {
    const {card, timers} = page();
    const items = Array.from({length: 8}, (_, i) =>
        card('https://site.example/' + i, i % 2 ? 'https://img.example/' + i + '.png' : undefined));
    assert.ok(items.every(item => !item.img.src));
    items.forEach(item => item.visible(true));
    assert.deepEqual(items.map(item => !!item.img.src), [true, true, true, true, false, false, false, false]);
    assert.equal(timers.size, 4);
    items[4].visible(false);

    const [[expire, delay]] = timers;
    assert.ok(delay > 0 && Number.isFinite(delay));
    assert.ok(items[0].spinning());
    timers.delete(expire);
    expire();
    assert.ok(!items[0].spinning() && !items[0].img.src);
    assert.ok(!items[4].img.src && items[5].img.src);
    assert.equal(timers.size, 4);

    items[1].img.onload();
    assert.ok(!items[1].spinning() && items[6].img.src);
    assert.equal(timers.size, 4);
    items[2].img.onerror();
    assert.ok(!items[2].spinning() && items[7].img.src);
    assert.equal(timers.size, 4);
    for (const i of [3, 5, 6, 7]) items[i].img.onload();
    assert.equal(timers.size, 0);
    assert.ok(!items[4].img.src);
    items[4].visible(true);
    assert.ok(items[4].img.src);
});
