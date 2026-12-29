import { sanitizeMenus, validIcon } from './nav-menus.js';

const MAX_CATEGORIES = 100;
const MAX_LINKS_TOTAL = 3000;
const MAX_NAME = 120, MAX_TIPS = 500, MAX_URL = 2048;
const URL_SCHEME_OK = new Set(['http:', 'https:']);

export function validateCategories(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, reason: 'CATEGORIES_TYPE' };
    const keys = Object.keys(raw);
    if (keys.length > MAX_CATEGORIES) return { ok: false, reason: 'TOO_MANY_CATEGORIES' };

    let total = 0;
    for (const name of keys) {
        if (!name.trim() || name.length > MAX_NAME || name === '__proto__') {
            return { ok: false, reason: 'BAD_CATEGORY_NAME' };
        }
        const cat = raw[name];
        const links = Array.isArray(cat) ? cat : (cat && Array.isArray(cat.links) ? cat.links : null);
        if (!links || (cat.isHidden !== undefined && typeof cat.isHidden !== 'boolean')) {
            return { ok: false, reason: 'BAD_CATEGORY_SHAPE' };
        }
        if (cat.icon !== undefined && cat.icon !== '' && !validIcon(cat.icon)) {
            return { ok: false, reason: 'BAD_CATEGORY_ICON' };
        }

        total += links.length;
        if (total > MAX_LINKS_TOTAL) return { ok: false, reason: 'TOO_MANY_LINKS' };
        for (const l of links) {
            if (!l || typeof l !== 'object') return { ok: false, reason: 'BAD_LINK' };
            if (typeof l.name !== 'string' || !l.name.trim() || l.name.length > MAX_NAME) return { ok: false, reason: 'BAD_NAME' };
            if (typeof l.url !== 'string' || l.url.length === 0 || l.url.length > MAX_URL) return { ok: false, reason: 'BAD_URL' };

            let u;
            try { u = new URL(l.url); } catch { return { ok: false, reason: 'BAD_URL_FORMAT' }; }
            if (!URL_SCHEME_OK.has(u.protocol)) return { ok: false, reason: 'URL_SCHEME' };

            if (l.tips != null && typeof l.tips !== 'string') return { ok: false, reason: 'BAD_TIPS' };
            if (l.icon != null && typeof l.icon !== 'string') return { ok: false, reason: 'BAD_ICON' };
            if (l.category != null && typeof l.category !== 'string') return { ok: false, reason: 'BAD_LINK_CATEGORY' };
            for (const flag of ['isPrivate', 'isDirect']) {
                if (l[flag] != null && typeof l[flag] !== 'boolean') return { ok: false, reason: 'BAD_FLAG' };
            }
        }
    }
    return { ok: true, total };
}

// 文件预览和导入接口共用此校验。旧版分类数组和隐藏分类也计入书签总数。
export function validateImport(data) {
    if (data?.type === 'cfile-theme') return { ok: false, reason: 'THEME_FILE' };
    if (!data || typeof data !== 'object' || Array.isArray(data) || !Object.hasOwn(data, 'categories')) {
        return { ok: false, reason: 'MISSING_CATEGORIES' };
    }
    const check = validateCategories(data.categories);
    if (!check.ok) return check;
    const menus = data.menus === undefined ? undefined : sanitizeMenus(data.menus);
    if (menus === null) return { ok: false, reason: 'INVALID_MENUS' };
    return { ...check, menus };
}

export function sanitizeCategories(raw) {
    const out = {};
    for (const name of Object.keys(raw)) {
        const cat = Array.isArray(raw[name]) ? { isHidden: false, links: raw[name] } : raw[name];
        const normalized = {
            isHidden: !!cat.isHidden,
            links: (cat.links || []).map(l => ({
                name: String(l.name).slice(0, MAX_NAME),
                url: String(l.url).slice(0, MAX_URL),
                tips: l.tips ? String(l.tips).slice(0, MAX_TIPS) : '',
                icon: l.icon ? String(l.icon).slice(0, MAX_URL) : '',
                isPrivate: !!l.isPrivate,
                isDirect: !!l.isDirect,
                // 保留/回填分类归属：优先用传入值，缺失则用所在分类 key，避免 link.category 丢失后变成 undefined 分类
                category: l.category ? String(l.category).slice(0, MAX_NAME) : name,
            })),
        };
        if (validIcon(cat.icon)) normalized.icon = cat.icon;
        out[name] = normalized;
    }
    return out;
}
