// 首页的展示状态、搜索和动效。与 nav-worker 的数据和编辑脚本在同一个浏览器作用域运行。
export const navigationScript = String.raw`
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
let motionReduced = systemMotion.matches;
const sections = document.getElementById('sections-container');
const searchInput = document.getElementById('search-input');
const message = document.getElementById('nav-message');
const ALL_GROUPS = Symbol('全部书签');
// 刷新时恢复当前页面的「全部书签」，新开首页仍默认显示首个分类。
let activeCategory = history.state?.navShowAll === true ? ALL_GROUPS : undefined;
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

// 个人外观独立于可由管理员发布的全站主题。
const appearanceKey = 'navAppearance.v1';
const defaultAppearance = {'glass-blur':14, 'glass-tint':24, 'bookmark-radius':21, motion:true};

function applyAppearance() {
    const root = document.documentElement;
    const values = ui.appearance;
    root.style.setProperty('--glass-blur', values['glass-blur'] + 'px');
    root.style.setProperty('--glass-tint', values['glass-tint'] + '%');
    root.style.setProperty('--bookmark-radius', values['bookmark-radius'] + 'px');
    ui.systemMotion = systemMotion.matches;
    motionReduced = !values.motion || ui.systemMotion;
    root.classList.toggle('motion-reduced', motionReduced);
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
    if (ui.appLayout) toggleAppLayout(false);
    if (!ui.followSystemTheme) setColorMode(null);
    try {
        localStorage.removeItem(appearanceKey);
    } catch { ui.storageError = true; }
}

function initAppearance() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(appearanceKey)); } catch { /* 使用默认外观 */ }
    ui.appearance = {...defaultAppearance};
    for (const [key, min, max] of [['glass-blur',2,32],['glass-tint',10,68],['bookmark-radius',8,32]]) {
        if (Number.isFinite(saved?.[key])) ui.appearance[key] = Math.min(max, Math.max(min, saved[key]));
    }
    if (typeof saved?.motion === 'boolean') ui.appearance.motion = saved.motion;
    applyAppearance();
    if (systemMotion.addEventListener) systemMotion.addEventListener('change', applyAppearance);
    else systemMotion.addListener(applyAppearance);
}

// 系统布局配置保存在浏览器本地，供搜索框、天气、描述和卡片列数共同使用。
const layoutKey = 'navLayout.v1';
const defaultLayout = {showSearch: true, showWeather: false, description: '', columns: 'auto'};
const layoutColumnOptions = new Set(['auto', '2', '3', '4', '5', '6', '8']);
let weatherRequestId = 0;

function weatherLabel(code) {
    if (code === 0) return '晴';
    if ([1, 2].includes(code)) return '少云';
    if (code === 3) return '阴';
    if ([45, 48].includes(code)) return '雾';
    if ([51, 53, 55, 56, 57].includes(code)) return '毛毛雨';
    if ([61, 63, 65, 66, 67].includes(code)) return '降雨';
    if ([71, 73, 75, 77].includes(code)) return '降雪';
    if ([80, 81, 82].includes(code)) return '阵雨';
    if ([85, 86].includes(code)) return '阵雪';
    if ([95, 96, 99].includes(code)) return '雷雨';
    return '天气';
}

function loadWeather() {
    const weather = document.getElementById('nav-weather');
    if (!weather || !ui.layout.showWeather || weather.dataset.loading === '1' || weather.dataset.loaded === '1') return;
    weather.hidden = false;
    weather.dataset.loading = '1';
    weather.textContent = '正在获取天气…';
    if (!navigator.geolocation) {
        weather.textContent = '天气暂不可用';
        weather.dataset.loading = '0';
        return;
    }
    const requestId = ++weatherRequestId;
    navigator.geolocation.getCurrentPosition(async position => {
        if (requestId !== weatherRequestId) return;
        try {
            const {latitude, longitude} = position.coords;
            const query = new URLSearchParams({latitude, longitude, current: 'temperature_2m,weather_code', timezone: 'auto'});
            const response = await fetch('https://api.open-meteo.com/v1/forecast?' + query, {signal: AbortSignal.timeout(8000)});
            if (!response.ok) throw new Error('weather request failed');
            const data = await response.json();
            if (requestId !== weatherRequestId || !ui.layout.showWeather) return;
            const current = data.current;
            weather.textContent = current?.temperature_2m == null
                ? '天气暂不可用'
                : '天气 · ' + current.temperature_2m + (current_units?.temperature_2m || '°C') + ' · ' + weatherLabel(current.weather_code);
            weather.dataset.loaded = '1';
        } catch {
            if (requestId === weatherRequestId) weather.textContent = '天气暂不可用';
        } finally {
            if (requestId === weatherRequestId) weather.dataset.loading = '0';
        }
    }, () => {
        if (requestId !== weatherRequestId) return;
        weather.textContent = '天气暂不可用';
        weather.dataset.loading = '0';
    }, {enableHighAccuracy: false, timeout: 8000, maximumAge: 900000});
}

function applyLayout() {
    const layout = ui.layout;
    const search = document.querySelector('.nav-search');
    const description = document.getElementById('nav-description');
    const weather = document.getElementById('nav-weather');
    if (search) {
        search.hidden = !layout.showSearch;
        search.setAttribute('aria-hidden', String(!layout.showSearch));
        if (!layout.showSearch && searchInput.value) {
            clearSearchInput();
            filterBookmarks();
        }
    }
    if (description) {
        description.textContent = String(layout.description || '').trim();
        description.hidden = !description.textContent;
    }
    if (weather) {
        weather.hidden = !layout.showWeather;
        if (!layout.showWeather && weather.dataset.loading === '1') {
            weatherRequestId++;
            weather.dataset.loading = '0';
        }
    }
    if (layout.columns === 'auto') document.documentElement.style.removeProperty('--nav-columns');
    else document.documentElement.style.setProperty('--nav-columns', layout.columns);
    if (layout.showWeather) loadWeather();
    if (layout.showSearch) lakeScene.refreshGlass();
}

function saveLayout() {
    ui.storageError = !safeSetItem(layoutKey, JSON.stringify(ui.layout));
}

function updateLayout(patch) {
    if (patch && typeof patch === 'object') Object.assign(ui.layout, patch);
    if (typeof ui.layout.description === 'string') ui.layout.description = ui.layout.description.slice(0, 80);
    if (!layoutColumnOptions.has(ui.layout.columns)) ui.layout.columns = 'auto';
    ui.layout.showSearch = ui.layout.showSearch !== false;
    ui.layout.showWeather = ui.layout.showWeather === true;
    applyLayout();
    saveLayout();
}

function resetLayout() {
    ui.layout = {...defaultLayout};
    applyLayout();
    try { localStorage.removeItem(layoutKey); ui.storageError = false; } catch { ui.storageError = true; }
}

function initLayout() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(layoutKey)); } catch { /* 使用默认配置 */ }
    ui.layout = {...defaultLayout};
    if (saved && typeof saved === 'object') {
        if (typeof saved.showSearch === 'boolean') ui.layout.showSearch = saved.showSearch;
        if (typeof saved.showWeather === 'boolean') ui.layout.showWeather = saved.showWeather;
        if (typeof saved.description === 'string') ui.layout.description = saved.description.slice(0, 80);
        if (layoutColumnOptions.has(saved.columns)) ui.layout.columns = saved.columns;
    }
    applyLayout();
}

function initNavigation() {
    function tick() {
        const now = new Date();
        const clock = document.getElementById('nav-clock');
        clock.dateTime = clock.textContent = now.toTimeString().slice(0,5);
        document.getElementById('nav-date').textContent =
            (now.getMonth()+1) + '月' + now.getDate() + '日　星期' + '日一二三四五六'[now.getDay()];
        setTimeout(tick, 60030 - now.getSeconds()*1000 - now.getMilliseconds());
    }
    tick();
    initAppearance();
    initLayout();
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
    const positions = new Map();
    if (!motionReduced) {
        for (const icon of sections.querySelectorAll('.section:not([hidden]) .bookmark:not([hidden]) .bookmark-icon')) {
            const rect = icon.getBoundingClientRect();
            if (rect.top < innerHeight && rect.bottom > 0) positions.set(icon,rect);
            if (rect.top > innerHeight) break;
        }
    }
    ui.appLayout = enabled;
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
    const names = [...sections.children].map(section => section.dataset.category);
    if (activeCategory !== ALL_GROUPS && !names.includes(activeCategory)) activeCategory = names[0];
    renderSidebarMenus(names);
    if (ui.sort) renderSort();
    filterBookmarks();
    editorObserver?.disconnect();
    if (isEditMode) {
        editorObserver = new IntersectionObserver(entries => {
            const top = entries.find(entry=>entry.isIntersecting);
            if (top && !filteringBookmarks) highlightCategory(top.target.dataset.category);
        }, {rootMargin:'-80px 0px -60% 0px'});
        for (const section of sections.children) editorObserver.observe(section);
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

// 编辑保存依赖完整的 DOM 顺序。筛选只调整可见性，不删掉任何未命中的书签。
function filterBookmarks() {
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
            if (card.hidden === match) card.hidden = !match;
            if (match) count++;
        }
        section.hidden = single ? name !== activeCategory : !!query && !count;
        if (!section.hidden) total += count;
    }
    message.hidden = !query && (sections.children.length>0 || isEditMode);
    if (query) message.textContent = total ? '找到 '+total+' 个书签' : '没有匹配的书签，换个关键词试试';
    else if (!message.hidden) message.textContent = isLoggedIn ? '进入编辑模式，创建第一个分类' : '暂无公开书签';
    else message.textContent = '';
    highlightCategory(searchQuery ? null : activeCategory);
    if (!query && !isEditMode && !motionReduced) {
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
