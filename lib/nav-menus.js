// 旧站点首次加载时使用原来的菜单。保存后以站点数据为准，包括空列表。
export const defaultMenus = [
    { id: 'tools', name: '常用工具', icon: 'bolt', children: ['开发资源', '前端'] },
    { id: 'resources', name: '资源搜索', icon: 'search', children: ['网盘搜索', '电子书搜索'] },
];

// 未关联一级菜单的分类使用文件夹图标，便于与书签入口区分。
export const UNGROUPED_CATEGORY_ICON = 'folder';

// 只有内置图标会被用作 SVG 路径。
export const menuIcons = {
    bolt: ['闪电', 'm14 2-10 12h7L10 22l10-12h-7Z'],
    search: ['搜索', 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5'],
    star: ['星标', 'm12 2 3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1Z'],
    folder: ['文件夹', 'M3 5h7l2 3h9v12H3ZM3 11h18'],
    code: ['代码', 'm7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16'],
    book: ['图书', 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'],
    cloud: ['云盘', 'M7 19a5 5 0 1 1 0-10 6 6 0 0 1 11.5 1.2A4.5 4.5 0 0 1 18 19Z'],
    grid: ['应用', 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
    home: ['首页', 'm2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9'],
    globe: ['地球', 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2q-8 10 0 20 8-10 0-20Z'],
    heart: ['爱心', 'M12 21 3.5 12.5C-2 6 6 0 12 6c6-6 14 0 8.5 6.5Z'],
    bookmark: ['书签', 'M6 3h12v18l-6-4-6 4Z'],
    work: ['工作', 'M3 7h18v13H3ZM9 7V4h6v3M3 12h18m-10 0v2h2v-2'],
    video: ['视频', 'M3 5h18v14H3ZM10 9l5 3-5 3Z'],
    music: ['音乐', 'M9 17V5l12-2v12M9 9l12-2M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm12-2a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z'],
    spark: ['灵感', 'm10 4 2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 2v6m-3-3h6'],
};

// 只保存 Iconify 的「图标集:图标名」，避免把常见的 URL 协议当作图标集。
export function isIconifyId(value) {
    return typeof value === 'string' && value.length <= 160 &&
        /^[a-z0-9]+(?:-[a-z0-9]+)*:[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) &&
        !/^(?:https?|ftps?|wss?|file|data|blob|javascript|vbscript|about|mailto|tel):/.test(value);
}

// 同一段校验也供页面的图标预览和表单使用。上传的图片在浏览器中缩成 PNG。
export function customIconType(value) {
    if (typeof value !== 'string' || !value || value.length > 16384) return null;
    if (/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+={0,2}$/.test(value)) return 'image';
    if (value.length > 2048 || /[\s\p{Cc}<>]/u.test(value)) return null;
    if (/^https?:\/\//i.test(value)) {
        try {
            const url = new URL(value);
            return url.hostname && !url.username && !url.password ? 'image' : null;
        } catch { return null; }
    }
    if (isIconifyId(value)) return 'iconify';
    if (value.length > 32 || !/[\p{L}\p{N}\p{S}\p{P}]/u.test(value)) return null;
    if ([...value].length === 1) return 'text';
    // 组合表情（如带肤色的手势）可能包含多个码点。
    return typeof Intl.Segmenter === 'function' && [...new Intl.Segmenter().segment(value)].length === 1
        ? 'text' : null;
}

export function validIcon(icon) {
    return typeof icon === 'string' && (Object.hasOwn(menuIcons, icon) || !!customIconType(icon));
}

// 图标随菜单关联保存。同一分类在不同菜单中可以有不同图标，过滤掉的分类也不暴露图标。
function withChildren(menu, children) {
    const {childIcons, ...rest} = menu;
    const entries = children.filter(name => childIcons && Object.hasOwn(childIcons, name))
        .map(name => [name, childIcons[name]]);
    if (entries.length) rest.childIcons = Object.fromEntries(entries);
    return {...rest, children};
}

export function sanitizeMenus(raw) {
    if (!Array.isArray(raw) || raw.length > 100) return null;
    const ids = new Set(), names = new Set(), menus = [];
    for (const item of raw) {
        if (!item || typeof item.name !== 'string') return null;
        const {id, icon, children, childIcons} = item;
        const name = item.name.trim();
        if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,48}$/.test(id) || ids.has(id)) return null;
        if (!name || name.length > 32 || names.has(name)) return null;
        if (!validIcon(icon)) return null;
        if (!Array.isArray(children) || children.length > 104 ||
            children.some(child => typeof child !== 'string' || !child.trim() || child.length > 120)) return null;
        if (childIcons !== undefined && (!childIcons || typeof childIcons !== 'object' || Array.isArray(childIcons) ||
            children.some(name => Object.hasOwn(childIcons, name) && !validIcon(childIcons[name])))) return null;
        ids.add(id);
        names.add(name);
        menus.push(withChildren({id, name, icon, childIcons}, [...new Set(children)]));
    }
    return menus;
}

const defaultShortcuts = new Set(defaultMenus.flatMap(menu => menu.children));

export function publicMenus(menus, categories, visible) {
    // 隐藏分类、仅有私密书签的分类及失效引用不进入访客页面。保留原有的搜索快捷入口。
    const source = Array.isArray(menus) ? menus : [];
    const allCategories = categories && typeof categories === 'object' ? categories : {};
    const visibleCategories = visible && typeof visible === 'object' ? visible : {};
    return source.map(menu => {
        const children = Array.isArray(menu.children) ? menu.children : [];
        return withChildren(menu, children.filter(name => Object.hasOwn(visibleCategories, name) ||
            (!Object.hasOwn(allCategories, name) && defaultShortcuts.has(name))));
    });
}
