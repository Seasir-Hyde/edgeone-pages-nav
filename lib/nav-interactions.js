// 在 body 创建前确定侧栏是否占位，避免刷新时左内边距从 200px 动画过渡到 0。
export const initialLayoutScript = String.raw`
const layoutKey = 'navLayout.v1';
let savedLayout;
try { savedLayout = JSON.parse(localStorage.getItem(layoutKey)); } catch { /* 使用默认配置 */ }
if (savedLayout?.autoHideSidebar === true) document.documentElement.classList.add('sidebar-auto-hide');
`;

// 在加载组件脚本前排好标题区，搜索框首次显示时就位于时钟、日期和天气下方。
export const initialHeroScript = String.raw`
function applyHeroLayout(layout) {
    const description = document.getElementById('nav-description');
    description.textContent = typeof layout?.description === 'string' ? layout.description.slice(0, 80).trim() : '';
    description.hidden = !description.textContent;
    const search = document.querySelector('.nav-search');
    search.hidden = layout?.showSearch === false;
    search.setAttribute('aria-hidden', String(search.hidden));
}

(function tick() {
    const now = new Date();
    const clock = document.getElementById('nav-clock');
    clock.dateTime = clock.textContent = now.toTimeString().slice(0,8);
    document.getElementById('nav-date').textContent =
        (now.getMonth()+1) + '月' + now.getDate() + '日　星期' + '日一二三四五六'[now.getDay()];
    setTimeout(tick, 1000 - now.getMilliseconds());
})();
if (savedLayout?.showWeather === true) {
    const weather = document.getElementById('nav-weather');
    weather.hidden = false;
    weather.textContent = '正在获取天气…';
}
applyHeroLayout(savedLayout);
`;

// 在导航组件加载前恢复已应用的画面。首张正式画布就绪后直接替换预览。
export const initialWallpaperScript = String.raw`
const saveWallpaperPreview = (() => {
    const key = 'navWallpaper.preview.v1';
    const stage = document.getElementById('lake-scene');
    let cached;
    try {
        const preview = JSON.parse(localStorage.getItem(key));
        const lake = document.documentElement.classList.contains('dark') ? 'night' : 'day';
        if ((preview?.scene === 'wallpaper' || preview?.scene === lake)
            && typeof preview.source === 'string' && preview.source.startsWith('data:image/jpeg;base64,')) {
            const image = new Image();
            image.alt = '';
            if (preview.scene === 'wallpaper') image.className = 'wallpaper';
            image.decoding = 'sync';
            image.onerror = () => {
                if (!stage.contains(image)) return;
                cached = undefined;
                image.remove();
            };
            image.src = preview.source;
            stage.append(image);
            cached = preview.signature;
        }
    } catch { /* 存储不可用时仍可从 IndexedDB 恢复壁纸 */ }

    // 直接缩小已排版的画布，保留居中、平铺等模式的实际位置，不重复下载在线图片。
    return (id, mode, canvas) => {
        if (!id || !canvas) return;
        const scene = canvas.className;
        const signature = [id, mode, scene, stage.clientWidth, stage.clientHeight].join(':');
        if (signature === cached) return;
        try {
            const scale = Math.min(1, 800 / Math.max(canvas.width, canvas.height));
            const thumb = document.createElement('canvas');
            thumb.width = Math.max(1, Math.round(canvas.width * scale));
            thumb.height = Math.max(1, Math.round(canvas.height * scale));
            thumb.getContext('2d').drawImage(canvas, 0, 0, thumb.width, thumb.height);
            const source = thumb.toDataURL('image/jpeg', 0.8);
            localStorage.setItem(key, JSON.stringify({signature, scene, source}));
            cached = signature;
        } catch {
            // 写满时清除旧图，避免刷新后短暂显示已移除的壁纸。
            try { localStorage.removeItem(key); } catch { /* 存储被禁用 */ }
            cached = undefined;
        }
    };
})();
`;

// 首页的展示状态、搜索和动效。与 nav-worker 的数据和编辑脚本在同一个浏览器作用域运行。
export const navigationScript = String.raw`
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
let motionReduced = systemMotion.matches;
let themeTransition;
const sections = document.getElementById('sections-container');
const searchInput = document.getElementById('search-input');
const message = document.getElementById('nav-message');
const linksError = document.getElementById('links-error');
const ALL_GROUPS = Symbol('全部书签');
// 新开首页展示全部书签，仅在当前页面明确切换到单分类后才恢复单分类视图。
let activeCategory = history.state?.navShowAll === false ? undefined : ALL_GROUPS;
let categoryRender;
let editorObserver;
let filteringBookmarks = false;
let searchDebounce;

function collapseSidebar(collapsed) {
    ui.collapsed = collapsed;
    document.body.classList.toggle('sidebar-collapsed', collapsed);
    if (motionReduced) lakeScene.refreshGlass();
}

function playMotion(node, frames, duration, delay = 0) {
    if (motionReduced || !node.animate) return;
    return node.animate(frames, {id:'nav-motion',duration, delay, easing:'cubic-bezier(.2,.75,.25,1)', fill:'backwards'});
}

function initColorMode() {
    const button = document.getElementById('color-mode-toggle');
    const root = document.documentElement;
    let restoreFrame;

    function updateLabel() {
        button.title = root.classList.contains('dark') ? '切换到亮色模式' : '切换到深色模式';
        button.setAttribute('aria-label', button.title);
    }

    function toggle() {
        // 新画面直接使用目标配色，避免湖景、侧栏和图标再各自渐变。
        root.classList.add('theme-updating');
        cancelAnimationFrame(restoreFrame);
        restoreFrame = requestAnimationFrame(() => {
            restoreFrame = requestAnimationFrame(() => root.classList.remove('theme-updating'));
        });
        const dark = !root.classList.contains('dark');
        applyTheme(dark);
        updateLabel();
        if (!safeSetItem('theme', dark ? 'dark' : 'light')) customAlert('浏览器无法保存，颜色模式仅在本页生效');
    }

    updateLabel();
    button.addEventListener('click', async event => {
        if (motionReduced || !document.startViewTransition) return toggle();

        let {clientX: x, clientY: y} = event;
        if (!event.detail && !x && !y) {
            const rect = button.getBoundingClientRect();
            x = rect.left + rect.width / 2;
            y = rect.top + rect.height / 2;
        }

        // 首屏或旋转屏幕后，等备用画布就绪再截取页面，避免切换途中闪现渐变底图。
        await lakeScene.ready;
        if (motionReduced) return toggle();
        let transition;
        try {
            transition = document.startViewTransition(() => {
                const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
                root.style.setProperty('--theme-center', x + 'px ' + y + 'px');
                root.style.setProperty('--theme-radius', radius + 'px');
                root.classList.add('theme-transition');
                toggle();
            });
        } catch {
            themeTransition?.skipTransition();
            return toggle();
        }

        themeTransition = transition;
        // 连点时浏览器会跳过前一次动画，但仍会执行每一次主题更新。
        transition.ready.catch(() => {});
        function cleanup() {
            if (transition !== themeTransition) return;
            themeTransition = null;
            root.classList.remove('theme-transition');
            root.style.removeProperty('--theme-center');
            root.style.removeProperty('--theme-radius');
        }
        transition.finished.then(cleanup, cleanup);
    });
}

// 个人外观独立于可由管理员发布的全站主题。
const appearanceKey = 'navAppearance.v1';
const defaultAppearance = {'glass-blur':14, 'glass-tint':24, 'bookmark-radius':21, 'search-radius':30, motion:true};

function applyAppearance() {
    const root = document.documentElement;
    const values = ui.appearance;
    root.style.setProperty('--glass-blur', values['glass-blur'] + 'px');
    root.style.setProperty('--glass-tint', values['glass-tint'] + '%');
    root.style.setProperty('--bookmark-radius', values['bookmark-radius'] + 'px');
    const searchRadius = values['search-radius'] + 'px';
    if (root.style.getPropertyValue('--search-radius') !== searchRadius) {
        root.style.setProperty('--search-radius', searchRadius);
        lakeScene.refreshGlass();
    }
    ui.systemMotion = systemMotion.matches;
    motionReduced = !values.motion || ui.systemMotion;
    root.classList.toggle('motion-reduced', motionReduced);
    if (motionReduced) themeTransition?.skipTransition();
    if (motionReduced && document.getAnimations) {
        for (const animation of document.getAnimations()) {
            if (animation.id === 'nav-motion') animation.finish();
        }
    }
}

function saveAppearance() {
    applyAppearance();
    ui.storageError = !safeSetItem(appearanceKey, JSON.stringify(ui.appearance));
}

function resetAppearance() {
    ui.appearance = {...defaultAppearance};
    applyAppearance();
    try {
        localStorage.removeItem(appearanceKey);
    } catch { ui.storageError = true; }
}

function initAppearance() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(appearanceKey)); } catch { /* 使用默认外观 */ }
    ui.appearance = {...defaultAppearance};
    for (const [key, min, max] of [['glass-blur',2,32],['glass-tint',10,68],['bookmark-radius',8,32],['search-radius',8,30]]) {
        if (Number.isFinite(saved?.[key])) ui.appearance[key] = Math.min(max, Math.max(min, saved[key]));
    }
    if (typeof saved?.motion === 'boolean') ui.appearance.motion = saved.motion;
    applyAppearance();
    if (systemMotion.addEventListener) systemMotion.addEventListener('change', applyAppearance);
    else systemMotion.addListener(applyAppearance);
}

// 保留原有的卡片列数，APP 视图单独记住每行图标数量。
const defaultLayout = {showSearch: true, showWeather: false, autoHideSidebar: false, description: '', columns: 'auto', appColumns: '12'};
const layoutColumnOptions = new Set(['auto', '2', '3', '4', '5', '6', '8']);
const appColumnOptions = new Set([...layoutColumnOptions, '12']);
const weather = document.getElementById('nav-weather');
let weatherRequest, weatherTimer;

async function updateWeather() {
    if (!weather) return;
    weather.hidden = !ui.layout.showWeather;
    if (weather.hidden) {
        weatherRequest?.abort();
        weatherRequest = null;
        clearTimeout(weatherTimer);
        weatherTimer = null;
        weather.textContent = '';
        return;
    }
    if (document.hidden || weatherRequest || weatherTimer) return;
    const controller = new AbortController();
    weatherRequest = controller;
    const timeout = setTimeout(() => controller.abort(), 8000);
    let delay = 15 * 60 * 1000;
    if (!weather.textContent) weather.textContent = '正在获取天气…';
    try {
        // 由浏览器直连公开接口，按访客 IP 定位，避免得到云函数所在城市的天气。
        const response = await fetch('https://uapis.cn/api/v1/misc/weather', {
            signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer',
        });
        if (!response.ok) throw new Error('天气请求失败');
        const {city, district, temperature, weather: condition} = await response.json();
        if (weatherRequest !== controller) return;
        const degrees = typeof temperature === 'string' && temperature.trim() ? Number(temperature) : temperature;
        if (!Number.isFinite(degrees) || typeof condition !== 'string' || !condition.trim()) {
            throw new Error('天气数据不完整');
        }
        const places = [city, district].filter(name => typeof name === 'string' && name.trim());
        const location = [...new Set(places)].join(' ');
        weather.textContent = [location, condition.trim(), degrees + '°C'].filter(Boolean).join(' · ');
    } catch {
        if (weatherRequest !== controller) return;
        weather.textContent = '天气获取失败，稍后自动重试';
        delay = 60 * 1000;
    } finally {
        clearTimeout(timeout);
        if (weatherRequest === controller) {
            weatherRequest = null;
            weatherTimer = setTimeout(() => {
                weatherTimer = null;
                updateWeather();
            }, delay);
        }
    }
}

function applyLayoutColumns() {
    const columns = ui.appLayout ? ui.layout.appColumns : ui.layout.columns;
    if (columns === 'auto') document.documentElement.style.removeProperty('--nav-columns');
    else document.documentElement.style.setProperty('--nav-columns', columns);
}

function applyLayout() {
    const layout = ui.layout;
    document.documentElement.classList.toggle('sidebar-auto-hide', layout.autoHideSidebar);
    applyHeroLayout(layout);
    if (!layout.showSearch && searchInput.value) {
        clearSearchInput();
        filterBookmarks();
    }
    applyLayoutColumns();
    updateWeather();
    if (layout.showSearch) lakeScene.refreshGlass();
}

function saveLayout() {
    ui.storageError = !safeSetItem(layoutKey, JSON.stringify(ui.layout));
}

function updateLayout(patch) {
    if (patch && typeof patch === 'object') Object.assign(ui.layout, patch);
    if (typeof ui.layout.description === 'string') ui.layout.description = ui.layout.description.slice(0, 80);
    if (!layoutColumnOptions.has(ui.layout.columns)) ui.layout.columns = defaultLayout.columns;
    if (!appColumnOptions.has(ui.layout.appColumns)) ui.layout.appColumns = defaultLayout.appColumns;
    ui.layout.showSearch = ui.layout.showSearch !== false;
    ui.layout.showWeather = ui.layout.showWeather === true;
    ui.layout.autoHideSidebar = ui.layout.autoHideSidebar === true;
    applyLayout();
    saveLayout();
}

function resetLayout() {
    ui.layout = {...defaultLayout};
    applyLayout();
    ui.storageError = false;
    if (ui.appLayout) toggleAppLayout(false);
    try { localStorage.removeItem(layoutKey); } catch { ui.storageError = true; }
}

function initLayout(saved) {
    ui.layout = {...defaultLayout};
    if (saved && typeof saved === 'object') {
        if (typeof saved.showSearch === 'boolean') ui.layout.showSearch = saved.showSearch;
        if (typeof saved.showWeather === 'boolean') ui.layout.showWeather = saved.showWeather;
        if (typeof saved.autoHideSidebar === 'boolean') ui.layout.autoHideSidebar = saved.autoHideSidebar;
        if (typeof saved.description === 'string') ui.layout.description = saved.description.slice(0, 80);
        if (layoutColumnOptions.has(saved.columns)) ui.layout.columns = saved.columns;
        if (appColumnOptions.has(saved.appColumns)) ui.layout.appColumns = saved.appColumns;
    }
    applyLayout();
}

function initScrollTools() {
    initFullscreenButton();
    const tools = document.getElementById('nav-tools');
    const backToTop = document.getElementById('back-to-top-btn');
    const mobile = matchMedia('(width < 768px)');
    const root = document.documentElement;
    let anchor = window.scrollY;
    mobile.addEventListener('change', () => {
        anchor = window.scrollY;
        tools.classList.remove('is-hidden');
    });
    window.addEventListener('scroll', () => {
        const top = window.scrollY;
        backToTop.classList.toggle('hidden', top <= 300);
        if (!mobile.matches) return;

        // 忽略越界回弹，从最近的转向点累计位移，避免手指轻颤时反复显隐。
        const y = Math.max(0, Math.min(top, root.scrollHeight - root.clientHeight));
        const hidden = tools.classList.contains('is-hidden');
        anchor = hidden ? Math.max(anchor, y) : Math.min(anchor, y);
        if (y > 0 && Math.abs(y - anchor) < 6) return;
        tools.classList.toggle('is-hidden', y > anchor);
        anchor = y;
    }, {passive:true});
}

function initFullscreenButton() {
    const button = document.getElementById('fullscreen-btn');
    if (!button) return;

    const root = document.documentElement;
    const getFullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement;
    const requestFullscreen = () => {
        const request = typeof root.requestFullscreen === 'function'
            ? root.requestFullscreen : root.webkitRequestFullscreen;
        return typeof request === 'function' ? request.call(root) : null;
    };
    const exitFullscreen = () => {
        const exit = typeof document.exitFullscreen === 'function'
            ? document.exitFullscreen : document.webkitExitFullscreen;
        return typeof exit === 'function' ? exit.call(document) : null;
    };
    const hasFallbackFullscreen = () => root.classList.contains('nav-fullscreen-fallback');
    let tipTimer;

    function updateState() {
        const active = Boolean(getFullscreenElement()) || hasFallbackFullscreen();
        button.setAttribute('aria-label', active ? '退出全屏' : '进入全屏');
        button.setAttribute('aria-pressed', String(active));
    }

    button.addEventListener('click', () => {
        // 触屏没有悬停，切换全屏也可能使按钮离开鼠标下方。
        button.classList.add('show-tip');
        clearTimeout(tipTimer);
        tipTimer = setTimeout(() => button.classList.remove('show-tip'), 1500);

        const active = Boolean(getFullscreenElement()) || hasFallbackFullscreen();
        if (active) {
            if (hasFallbackFullscreen()) root.classList.remove('nav-fullscreen-fallback');
            else {
                let exit;
                try { exit = exitFullscreen(); }
                catch { exit = null; }
                Promise.resolve(exit).catch(() => {}).finally(updateState);
            }
            updateState();
            return;
        }

        let request;
        try { request = requestFullscreen(); }
        catch { request = null; }
        if (request === null) {
            root.classList.add('nav-fullscreen-fallback');
            updateState();
            return;
        }
        Promise.resolve(request).catch(() => {}).finally(updateState);
    });

    document.addEventListener('fullscreenchange', updateState);
    document.addEventListener('webkitfullscreenchange', updateState);
    updateState();
}

function initNavigation() {
    initAppearance();
    initLayout(savedLayout);
    initScrollTools();
    document.addEventListener('visibilitychange', updateWeather);
    document.body.classList.toggle('app-layout', ui.appLayout);
    document.addEventListener('pointermove', event => {
        if (motionReduced || event.pointerType !== 'mouse') return;
        const panel = event.target.closest('.glass,.bookmark');
        if (!panel) return;
        const rect = panel.getBoundingClientRect();
        panel.style.setProperty('--mx',event.clientX - rect.left + 'px');
        panel.style.setProperty('--my',event.clientY - rect.top + 'px');
    }, {passive:true});
    document.body.addEventListener('transitionend', event => {
        if (event.target === document.body && event.propertyName === 'padding-left') lakeScene.refreshGlass();
    });
    lakeScene.init();
}

// 卡片和图标共用同一批节点，布局变化后从原位置过渡，保留图片、搜索及分类。
function toggleAppLayout(enabled) {
    closeActionMenu();
    const positions = new Map();
    if (!motionReduced) {
        for (const icon of sections.querySelectorAll('.section:not([hidden]) .bookmark:not([hidden]) .bookmark-icon')) {
            const rect = icon.getBoundingClientRect();
            if (rect.top < innerHeight && rect.bottom > 0) positions.set(icon,rect);
            if (rect.top > innerHeight) break;
        }
    }
    ui.appLayout = enabled;
    applyLayoutColumns();
    ui.storageError = !safeSetItem('appLayout', enabled);
    document.body.classList.toggle('app-layout', ui.appLayout);
    for (const [icon, before] of positions) {
        const after = icon.getBoundingClientRect();
        if (!after.width) continue;
        const x = before.left - after.left + (before.width-after.width)/2;
        const y = before.top - after.top + (before.height-after.height)/2;
        const from = 'translate('+x+'px,'+y+'px) scale('+(before.width/after.width)+')';
        playMotion(icon,[{transform:from},{transform:'none'}],340);
        playMotion(icon.nextElementSibling,[{opacity:0},{opacity:1}],190,90);
    }
}

function highlightCategory(name) {
    ui.selected = name;
}

function selectCategory(name) {
    const resetSearch = currentEngine === 'site' && !!searchInput.value;
    if (resetSearch) clearSearchInput();
    if (isEditMode) {
        if (resetSearch || filteringBookmarks) filterBookmarks();
        // 刚进入编辑时，侧栏已可点击，分类可能还在分批挂载。只保留本轮最后一次选择。
        if (categoryRender) {
            categoryRender.target = name;
            highlightCategory(name);
            return;
        }
        if (name === ALL_GROUPS) {
            highlightCategory(ALL_GROUPS);
            scrollToTop();
            return;
        }
        const section = document.getElementById(sectionId(name));
        if (section) {
            section.scrollIntoView({behavior:motionReduced?'instant':'smooth',block:'start'});
            highlightCategory(name);
        }
        return;
    }
    // 再次点击当前分类回到全部书签。
    const showAll = name === ALL_GROUPS || (name === activeCategory && !resetSearch);
    if (showAll !== (activeCategory === ALL_GROUPS)) {
        history.replaceState({...history.state, navShowAll: showAll}, '');
    }
    activeCategory = showAll ? ALL_GROUPS : name;
    filterBookmarks();
}

// 侧栏与排序列表共用当前可见分类，只有排序列表会写回分类顺序。
function renderCategoryButtons() {
    const groups = [...sections.children];
    const names = groups.map(section => section.dataset.category);
    if (activeCategory !== ALL_GROUPS && !names.includes(activeCategory)) activeCategory = names[0];
    renderSidebarMenus(names);
    if (ui.sort) renderSort();
    // 同步数据时不要让已经可见的卡片重新淡入。
    filterBookmarks({animate: false});
    editorObserver?.disconnect();
    editorObserver = null;
    if (isEditMode && groups.length) {
        // 回调只包含进出视口的分类。按页面顺序取工具栏下方仍可见的第一组。
        const start = document.getElementById('add-category-container');
        const visible = new Set();
        const offset = getComputedStyle(groups[0]).scrollMarginTop;
        editorObserver = new IntersectionObserver((entries, observer) => {
            if (observer !== editorObserver || !isEditMode) return;
            for (const {target, isIntersecting} of entries) {
                if (isIntersecting) visible.add(target);
                else visible.delete(target);
            }
            if (filteringBookmarks) return;
            const top = !visible.has(start) && groups.find(section => visible.has(section));
            highlightCategory(top ? top.dataset.category : ALL_GROUPS);
        }, {rootMargin:'-' + offset + ' 0px 0px'});
        editorObserver.observe(start);
        for (const section of groups) editorObserver.observe(section);
    }
}

function renderSort() {
    const list = document.getElementById('category-sort-list');
    if (!list) return;
    setupCategoryDragSort(list);
    list.replaceChildren(...ui.names.map(name => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'category-button';
        button.draggable = true;
        button.dataset.target = name;
        button.textContent = name;
        button.onclick = () => {
            if (categoryDragSuppressClick) return;
            ui.sort = false;
            selectCategory(name);
        };
        return button;
    }));
}

const selectAllBookmarks = document.getElementById('select-all-bookmarks');
const batchMenuToggle = document.getElementById('batch-menu-toggle');
const batchMenu = document.getElementById('batch-menu');
const batchActionLabel = document.getElementById('batch-action-label');
const clearSelection = document.getElementById('clear-bookmarks');
const privateSelection = document.getElementById('private-bookmarks');
const publicSelection = document.getElementById('public-bookmarks');
const deleteSelection = document.getElementById('delete-bookmarks');
let bookmarkActionPending = false;

const cardMenu = document.getElementById('card-menu');
let activeActionMenu = null;

function closeActionMenu(restoreFocus = false) {
    if (!activeActionMenu) return;
    const {button, menu, controller} = activeActionMenu;
    activeActionMenu = null;
    controller.abort();
    menu.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (restoreFocus) button.focus({preventScroll: true});
}

function positionActionMenu() {
    const {button, menu} = activeActionMenu;
    // 批量菜单对齐工具栏外沿，避免盖住按钮外侧的留白。
    const rect = (menu === batchMenu ? button.parentElement : button).getBoundingClientRect();
    const {clientWidth, clientHeight} = document.documentElement;
    if (!rect.width || rect.bottom <= 0 || rect.top >= clientHeight || rect.right <= 0 || rect.left >= clientWidth) {
        return closeActionMenu();
    }
    const margin = 8, gap = 4;
    const below = clientHeight - rect.bottom;
    if (menu === batchMenu) menu.style.maxHeight = Math.max(rect.top, below) - gap - margin + 'px';
    const {width, height} = menu.getBoundingClientRect();
    // 默认与按钮右边缘对齐，左侧放不下时向右展开。下方空间不足时优先使用较宽裕的一侧。
    const left = rect.right - width < margin ? rect.left : rect.right - width;
    const above = below < height + gap + margin && rect.top > below;
    const top = above ? rect.top - gap - height : rect.bottom + gap;
    menu.style.left = Math.max(margin, Math.min(left, clientWidth - width - margin)) + 'px';
    menu.style.top = Math.max(margin, Math.min(top, clientHeight - height - margin)) + 'px';
}

function toggleActionMenu(button, menu, initialFocus) {
    if (!isEditMode || button.disabled || activeActionMenu?.button === button) return closeActionMenu();
    closeActionMenu();
    const controller = new AbortController();
    const {signal} = controller;
    activeActionMenu = {button, menu, controller};
    button.setAttribute('aria-expanded', 'true');
    menu.hidden = false;
    positionActionMenu();
    if (menu.hidden) return;

    // 批量操作和单个书签共用浮层定位，只在打开期间监听外部操作。
    function dismiss(event) {
        if (!button.contains(event.target) && !menu.contains(event.target)) closeActionMenu();
    }
    document.addEventListener('pointerdown', dismiss, {capture: true, signal});
    document.addEventListener('focusin', dismiss, {signal});
    document.addEventListener('dragstart', () => closeActionMenu(), {signal});
    window.addEventListener('scroll', positionActionMenu, {capture: true, passive: true, signal});
    window.addEventListener('resize', positionActionMenu, {signal});
    (initialFocus || menu.querySelector('button:enabled')).focus({preventScroll: menu === cardMenu});
    return signal;
}

function toggleCardMenu(button) {
    const signal = toggleActionMenu(button, cardMenu);
    if (!signal) return;
    cardMenu.addEventListener('click', event => {
        const action = event.target.closest('button');
        if (!action) return;
        const card = button.closest('.bookmark');
        closeActionMenu(true);
        if (action.matches('.menu-edit')) showEditDialog(card.bookmark);
        else if (action.matches('.menu-delete')) removeBookmarks([card]);
    }, {signal});
}

function selectionSummary(groups, bookmarks) {
    if (!groups) return bookmarks + ' 个书签';
    if (!bookmarks) return groups + ' 个空分类';
    return groups + ' 个分类、' + bookmarks + ' 个书签';
}

function updateSelection() {
    function updateCheckbox(box, count, total) {
        box.disabled = !total;
        box.checked = total > 0 && count === total;
        box.indeterminate = count > 0 && count < total;
    }
    let selected = 0, total = 0, groups = 0, privateCount = 0;
    for (const section of sections.children) {
        const visible = section.querySelectorAll('.bookmark:not([hidden])').length;
        const checked = section.querySelectorAll('.bookmark-select:checked');
        const count = checked.length;
        for (const box of checked) {
            if (box.closest('.bookmark').bookmark.isPrivate) privateCount++;
        }
        const box = section.querySelector('.section-select');
        // 分类本身也是一项。逐个勾完书签时只显示半选，不能据此删除分类。
        if (filteringBookmarks || count !== visible) section.categorySelected = false;
        if (section.categorySelected) groups++;
        updateCheckbox(box, count + (section.categorySelected ? 1 : 0), visible + (filteringBookmarks ? 0 : 1));
        const name = section.dataset.category;
        const label = filteringBookmarks ? '全选「' + name + '」中的可见书签' : '选择分类「' + name + '」及全部书签';
        if (box.title !== label) {
            box.title = label;
            box.setAttribute('aria-label', label);
        }
        selected += count;
        total += visible;
    }
    updateCheckbox(selectAllBookmarks, selected + groups, total + (filteringBookmarks ? 0 : sections.children.length));
    selectAllBookmarks.title = filteringBookmarks ? '全选可见书签' : '全选分类和书签，包含空分类';
    document.getElementById('select-all-label').textContent = filteringBookmarks ? '全选结果' : '全选';
    document.getElementById('bookmark-count').textContent = '已选 ' + selectionSummary(groups, selected);
    batchMenuToggle.disabled = clearSelection.disabled = deleteSelection.disabled = !selected && !groups;
    privateSelection.disabled = selected === privateCount;
    publicSelection.disabled = !privateCount;
}

function initBookmarkSelection() {
    function select(targets, checked) {
        // 立即应用尚在防抖中的搜索。点击的是「全选结果」时，即使关键词刚清空也不选分类。
        const wasFiltering = filteringBookmarks;
        filterBookmarks();
        for (const section of targets) {
            section.categorySelected = checked && !wasFiltering && !filteringBookmarks;
            for (const box of section.querySelectorAll('.bookmark:not([hidden]) .bookmark-select')) {
                box.checked = checked;
            }
        }
        updateSelection();
    }
    function selectedCards() {
        closeActionMenu(true);
        filterBookmarks();
        return Array.from(sections.querySelectorAll('.bookmark-select:checked'), box => box.closest('.bookmark'));
    }
    batchMenuToggle.onclick = () => toggleActionMenu(batchMenuToggle, batchMenu);
    batchMenuToggle.onkeydown = event => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        toggleActionMenu(batchMenuToggle, batchMenu, event.key === 'ArrowUp' ? deleteSelection : clearSelection);
    };
    batchMenu.onkeydown = event => {
        if (event.key === 'Tab') return closeActionMenu(true);
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const items = [...batchMenu.querySelectorAll('button:enabled')];
        const step = event.key === 'ArrowUp' ? -1 : 1;
        const index = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
            : (items.indexOf(event.target) + step + items.length) % items.length;
        items[index].focus();
    };
    selectAllBookmarks.onchange = () => select(sections.children, selectAllBookmarks.checked);
    clearSelection.onclick = () => {
        select(sections.children, false);
        selectAllBookmarks.focus({preventScroll: true});
    };
    privateSelection.onclick = () => setBookmarkPrivacy(selectedCards(), true);
    publicSelection.onclick = () => setBookmarkPrivacy(selectedCards(), false);
    deleteSelection.onclick = () => {
        const cards = selectedCards();
        const groups = [...sections.children].filter(section => section.categorySelected);
        return removeBookmarks(cards, true, groups);
    };
    sections.addEventListener('change', event => {
        const box = event.target;
        if (box.matches('.section-select')) select([box.closest('.section')], box.checked);
        if (box.matches('.bookmark-select')) updateSelection();
    });
    sections.addEventListener('click', event => {
        if (!isEditMode || mobilePlaceholder || event.target.closest('input, .bookmark-actions')) return;
        event.target.closest('.bookmark')?.querySelector('.bookmark-select').click();
    });
}

// 只为省略协议的主机地址提供补全，避免将相对路径或其他协议改写成 HTTPS。
function suggestHttps(url) {
    const address = url.replace(/^\/\//, '');
    const host = address.split(/[/?#]/, 1)[0];
    if (!/^(?:localhost|[^.:\s@\\]+(?:\.[^.:\s@\\]+)+|\[[\da-f:.]+\])(?::\d+)?$/i.test(host)) return;
    return 'https://' + address;
}

// 编辑和拖拽都按对象定位原书签，允许多个分类中存在相同网址。
function bookmarkChanges(oldLink, link, position) {
    const next = {...categories};
    const target = link.category;
    if (!Object.hasOwn(next, target)) return;
    let source;
    if (oldLink) {
        source = Object.keys(next).find(name => next[name].links.includes(oldLink));
        if (!source) return;
        const links = next[source].links.slice();
        const index = links.indexOf(oldLink);
        links.splice(index, 1);
        next[source] = {...next[source], links};
        if (source === target) position ??= index;
    }
    const links = next[target].links.slice();
    links.splice(position ?? links.length, 0, link);
    next[target] = {...next[target], links};
    return {next, source};
}

// 每次写入都包含完整分类。等待响应期间避免第二次操作再用旧列表提交。
let savingCategories = false;
async function saveCategories(action, next, menus) {
    if (!isEditMode || !isLoggedIn || savingCategories) return false;
    // 在侧栏抽屉内换图标时，背景由抽屉锁定，保存结束后仍需保持锁定。
    const panels = [...document.querySelectorAll('.nav-main, .nav-hero, #nav-ui, #category-menu-toggle, #category-sort-list')]
        .filter(panel => !panel.inert);
    savingCategories = true;
    try {
        for (const panel of panels) panel.inert = true;
        const data = {categories: next};
        if (menus) data.menus = menus;
        if (!await saveDataToServer(action, data)) return false;
        // 重建键的顺序，同时保留未改动书签的对象引用。
        for (const name of Object.keys(categories)) delete categories[name];
        Object.assign(categories, next);
        if (menus) sidebarMenus = menus;
        return true;
    } finally {
        for (const panel of panels) panel.inert = false;
        savingCategories = false;
    }
}

async function setBookmarkPrivacy(cards, isPrivate) {
    if (!isEditMode || !isLoggedIn || bookmarkActionPending || savingCategories) return;
    const changed = cards.filter(card => !!card.bookmark.isPrivate !== isPrivate);
    if (!changed.length) return;
    const action = isPrivate ? '设为私密' : '取消私密';
    const count = changed.length + ' 个书签';
    const prompt = isPrivate
        ? '确定将 ' + count + '设为私密吗？只有登录后的管理员可见。'
        : '确定取消这 ' + count + '的私密设置吗？除隐藏分类中的书签外，访客将能看到这些书签。';
    // 相同网址也可以有不同的私密设置。确认期间卡片被替换时不能改到其他书签。
    const replacements = new Map(changed.map(({bookmark}) => [bookmark, {...bookmark, isPrivate}]));
    bookmarkActionPending = true;
    try {
        if (!await customConfirm(prompt, '批量' + action, {
            autofocus: false, confirmButtonText: action, cancelButtonText: '返回',
        })) return;
        if (!isEditMode || !isLoggedIn || changed.some(card =>
            !card.isConnected || card.hidden || !replacements.has(card.bookmark) || !card.querySelector('.bookmark-select').checked)) return;

        const next = Object.fromEntries(Object.entries(categories).map(([name, group]) => [
            name, {...group, links: group.links.map(link => replacements.get(link) || link)}
        ]));
        batchActionLabel.textContent = '保存中…';
        if (!await saveCategories('批量' + action, next)) return;
        for (const card of changed) {
            card.bookmark = replacements.get(card.bookmark);
            card.dataset.isPrivate = isPrivate;
        }
        updateSelection();
        NavUI.success(count + '已' + action);
    } finally {
        batchActionLabel.textContent = '批量操作';
        bookmarkActionPending = false;
    }
}

async function removeBookmarks(cards, batch = false, groups = []) {
    if (!isEditMode || !isLoggedIn || bookmarkActionPending || (!cards.length && !groups.length)) return;
    bookmarkActionPending = true;
    try {
        if (batch) {
            const summary = selectionSummary(groups.length, cards.length);
            const note = groups.length ? '' : '分类会保留。';
            if (!await customConfirm('确定删除选中的 ' + summary + '吗？' + note + '删除后无法撤销。', '批量删除', {
                autofocus: false, confirmButtonType: 'danger', confirmButtonText: '确认删除',
            })) return;
        }
        if (!isEditMode || !isLoggedIn || cards.some(card => !card.isConnected || card.hidden)) return;
        // 以对象区分同网址书签。整批保存成功后再修改页面和本地数据。
        const selected = new Set(cards.map(card => card.bookmark));
        const next = Object.fromEntries(Object.entries(categories).map(([name, group]) => [
            name, {...group, links: group.links.filter(link => !selected.has(link))}
        ]));
        const names = new Set();
        for (const section of groups) {
            const name = section.dataset.category;
            // 确认期间若选择失效或分类中还有未选书签，停止整批删除。
            if (!section.isConnected || section.hidden || !section.categorySelected || next[name]?.links.length !== 0) return;
            delete next[name];
            names.add(name);
        }
        const menus = names.size ? menusAfterCategoryChange(names) : undefined;
        if (batch) batchActionLabel.textContent = '删除中…';
        if (!await saveCategories(batch ? '批量删除' : '删除书签', next, menus)) return;
        for (const card of cards) card.remove();
        for (const section of groups) section.remove();
        if (groups.length) renderCategoryButtons();
        else filterBookmarks();
    } finally {
        if (batch) batchActionLabel.textContent = '批量操作';
        bookmarkActionPending = false;
    }
}

function handleLinksReadError(result) {
    const code = result?.error === 'BACKUP_FAILED' ? result.detail : result?.error;
    if (code !== 'STORAGE_UNAVAILABLE' && code !== 'DATA_CORRUPT') return false;
    showLinksError(code);
    return true;
}

function validLinksRev(rev) {
    return typeof rev === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(rev);
}

let linksWriteTail = Promise.resolve();
const pendingLinkWrites = new Set();

// 入队时冻结内容，出队时才取上一次成功提交的版本。整页重读后旧队列失效。
function enqueueLinksWrite(data, {importing = false, confirmEmpty = false} = {}) {
    if (!isLoggedIn || !ui.canWriteLinks || !validLinksRev(confirmedLinks?.rev)) return false;
    const requestId = linksRequest;
    if ([...pendingLinkWrites].some(item => item.requestId === requestId && item.importing)) return false;
    const write = {requestId, body: JSON.stringify(data), importing};
    pendingLinkWrites.add(write);
    const active = () => requestId === linksRequest && isLoggedIn && ui.canWriteLinks;

    function conflict(reason) {
        // 还未应用到页面的菜单、删除、排序及后续排队修改，也属于草稿。
        const draft = {categories: confirmedLinks.categories, menus: confirmedLinks.menus};
        for (const item of pendingLinkWrites) {
            if (item.requestId !== requestId || (item.importing && item !== write)) continue;
            const patch = JSON.parse(item.body);
            if (patch.categories !== undefined) draft.categories = patch.categories;
            if (patch.menus !== undefined) draft.menus = patch.menus;
        }
        showLinksConflict(draft, reason);
        return false;
    }

    async function send() {
        if (!active()) return false;
        const headers = {'Content-Type': 'application/json', 'X-Nav-Rev': confirmedLinks.rev};
        if (confirmEmpty) headers['X-Confirm-Empty'] = 'true';
        const response = await fetchWithAuth(importing ? '/api/importData' : '/api/saveData', {
            method: 'POST', headers, body: write.body,
        });
        if (!active()) return false;
        if (response.status === 401) {
            logout();
            await customAlert('登录凭证已过期，请重新登录');
            return false;
        }
        const result = await response.json().catch(() => null);
        if (!active()) return false;
        if (response.status === 409) return conflict(result?.error || 'REV_CONFLICT');
        if (response.status === 428 || result?.error === 'WRITE_UNCERTAIN') return conflict(result?.error);
        if (handleLinksReadError(result)) return false;
        if (!response.ok || !result?.success) throw new Error(result?.detail || result?.error || 'SAVE_FAILED');
        if (!validLinksRev(result.rev) || result.rev === confirmedLinks.rev) return conflict('MISSING_REV');
        const snapshot = JSON.parse(write.body);
        if (snapshot.categories !== undefined) confirmedLinks.categories = snapshot.categories;
        if (snapshot.menus !== undefined) confirmedLinks.menus = snapshot.menus;
        confirmedLinks.rev = result.rev;
        // 导入成功后立即禁止用旧页面的分类继续提交，等待用户关闭提示并刷新。
        if (importing) ui.canWriteLinks = false;
        return true;
    }

    const task = linksWriteTail.then(send).finally(() => pendingLinkWrites.delete(write));
    linksWriteTail = task.catch(() => {});
    return task;
}

function downloadFile(file, name = file.name) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(file);
    try {
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
    } finally {
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
}

async function exportData() {
    if (!await validateTokenOrRedirect()) return;
    const format = await NavUI.chooseExportFormat();
    if (!format) return;

    try {
        const res = await fetchWithAuth('/api/exportData', {method: 'POST'});
        if (res.status === 401) {
            logout();
            await customAlert('登录凭证已过期，请重新登录');
            return;
        }
        const data = await res.json();
        if (!res.ok) {
            if (handleLinksReadError(data)) return;
            throw new Error('Export failed');
        }
        downloadFile(NavUI.createExportFile(data, format));
    } catch (error) {
        if (error.message !== 'Unauthorized') await customAlert('导出失败');
    }
}

function importData() {
    if (!ui.canWriteLinks) return;
    // 在点击事件内直接打开选择器，取消选文件时不弹确认框。
    const input = document.getElementById('import-file-input');
    if (input.disabled) return;
    input.value = '';
    input.onchange = async () => {
        const file = input.files[0];
        if (!file) return;
        input.disabled = true;
        try {
            await importConfigFile(file);
        } finally {
            input.disabled = false;
        }
    };
    input.click();
}

async function importConfigFile(file) {
    if (!ui.canWriteLinks) return;
    const requestId = linksRequest;
    let data;
    try {
        const content = (await file.text()).trimStart();
        // 兼容没有 DOCTYPE 的浏览器书签，以及保存为 TXT 的 JSON 备份。
        data = content.startsWith('<') ? parseBookmarks(content) : JSON.parse(content);
    } catch {
        await customAlert('无法读取书签配置，请检查文件内容。');
        return;
    }
    const check = NavUI.validateImport(data);
    if (!check.ok) {
        await customAlert(check.reason === 'THEME_FILE'
            ? '这是主题文件，请在「主题皮肤」中选择「导入主题」。'
            : '书签配置无效，请检查分类、书签和菜单格式。');
        return;
    }
    if (!await validateTokenOrRedirect()) return;
    if (!await NavUI.confirmImport(file.name, getAllLinks().length, check)) return;
    if (!ui.canWriteLinks || requestId !== linksRequest) return;

    const panels = document.querySelectorAll('.nav-main, .nav-hero, #nav-ui, #category-menu-toggle');
    try {
        for (const panel of panels) panel.inert = true;
        if (!await enqueueLinksWrite(data, {importing: true, confirmEmpty: check.total === 0})) return;
        await customAlert('数据导入成功！');
        location.reload();
    } catch (error) {
        if (requestId !== linksRequest || error.message === 'Unauthorized') return;
        if (error.message === 'BACKUP_FAILED') {
            await customAlert('备份失败，已停止导入。原有书签和菜单未更改。');
        } else await customAlert('数据导入失败，请重试。');
    } finally {
        for (const panel of panels) panel.inert = false;
    }
}

// 编辑保存依赖完整的 DOM 顺序。筛选只调整可见性，不删掉任何未命中的书签。
function filterBookmarks({animate = true} = {}) {
    closeActionMenu();
    const searchQuery = currentEngine === 'site' ? searchInput.value.trim().toLowerCase() : '';
    // 一级菜单只负责导航，不改写书签分类。没有同名分类时，继续按快捷入口搜索。
    const selected = !isEditMode && activeCategory && activeCategory !== ALL_GROUPS;
    const fallback = selected && !document.getElementById(sectionId(activeCategory))
        ? activeCategory.replace(/搜索$/, '') : '';
    const query = searchQuery || fallback;
    const single = !query && !isEditMode && activeCategory !== ALL_GROUPS;
    const wasFiltering = filteringBookmarks;
    filteringBookmarks = !!query;
    sections.classList.toggle('single-group', single);
    let total = 0;
    for (const section of sections.children) {
        const name = section.dataset.category;
        // 切换分类时只处理分组，搜索开始或结束时才遍历各个书签。
        if (!query && !wasFiltering) {
            section.hidden = single && name !== activeCategory;
            continue;
        }
        const matchGroup = !query || name.toLowerCase().includes(query);
        let count = 0;
        for (const card of section.querySelectorAll('.bookmark')) {
            const match = matchGroup || card.searchText.includes(query);
            if (card.hidden === match) {
                card.hidden = !match;
                if (!match && isEditMode) card.querySelector('.bookmark-select').checked = false;
            }
            if (match) count++;
        }
        section.hidden = single ? name !== activeCategory : !!query && !count;
        if (!section.hidden) total += count;
    }
    if (isEditMode) updateSelection();
    message.hidden = (!query && (sections.children.length>0 || isEditMode))
        || (!sections.children.length && !linksError.hidden);
    if (query) message.textContent = total ? '找到 '+total+' 个书签' : '没有匹配的书签，换个关键词试试';
    else if (!message.hidden) message.textContent = isLoggedIn ? '进入编辑模式，创建第一个分类' : '暂无公开书签';
    else message.textContent = '';
    highlightCategory(searchQuery ? null : activeCategory);
    if (animate && !query && !isEditMode && !motionReduced) {
        const visible = sections.querySelectorAll('.section:not([hidden]) .bookmark');
        for (let i=0; i<Math.min(visible.length,24); i++) {
            playMotion(visible[i],[{opacity:.05,translate:'0 9px'},{opacity:1,translate:'0 0'}],245,Math.min(i,9)*18);
        }
    }
}

function clearSearchInput() {
    clearTimeout(searchDebounce);
    searchInput.value = '';
    document.getElementById('clear-search-button').classList.add('hidden');
}

function initSearch(elements) {
    const clear = elements.clearSearchButton;
    searchInput.closest('.nav-search').addEventListener('click', event => {
        if (!event.target.closest('button, input, #search-engine-menu')) searchInput.focus();
    });
    function refresh() {
        clearTimeout(searchDebounce);
        clear.classList.toggle('hidden',!searchInput.value);
        filterBookmarks();
    }
    clear.onclick = () => {
        clearSearchInput();
        filterBookmarks();
        searchInput.focus();
    };
    elements.searchButton.onclick = () => {
        const query = searchInput.value.trim();
        if (!query) return searchInput.focus();
        if (currentEngine === 'site') refresh();
        else window.open(searchEngines[currentEngine]+encodeURIComponent(query),'_blank','noopener,noreferrer');
    };
    searchInput.addEventListener('input', () => {
        clear.classList.toggle('hidden',!searchInput.value);
        clearTimeout(searchDebounce);
        if (currentEngine === 'site') searchDebounce = setTimeout(refresh,110);
    });
    document.addEventListener('keydown', event => {
        if (event.isComposing || event.defaultPrevented || document.querySelector('.el-overlay:not([style*="display: none"])')) return;
        if (event.key === 'Escape') {
            if (activeActionMenu) return closeActionMenu(true);
            ui.settings = false;
            document.getElementById('search-engine-menu').classList.add('hidden');
            if (event.target === searchInput) {
                if (searchInput.value) clear.click();
                else searchInput.blur();
            }
        }
        if (event.target === searchInput && event.key === 'Enter') {
            event.preventDefault();
            elements.searchButton.click();
        }
        if (!ui.layout.showSearch || event.key !== '/' || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.target.isContentEditable || event.target.closest('input,textarea,select,[role=textbox]')) return;
        event.preventDefault();
        ui.settings = false;
        document.getElementById('search-engine-menu').classList.add('hidden');
        searchInput.focus({preventScroll:true});
        searchInput.select();
        if (window.scrollY) scrollToTop();
    });
}
`;
