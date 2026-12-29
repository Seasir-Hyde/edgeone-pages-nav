import { reactive } from 'vue';
import { wallpaperPresets } from '../lib/nav-wallpaper-presets.js';
import { normalizeWallpaperUrl, prepareWallpaperImage } from '../lib/nav-wallpaper-image.js';
import { wallpaperStore } from '../lib/nav-wallpaper-store.js';

export const presets = [{id: 'lake', name: '昼夜湖景'}, ...wallpaperPresets];
export const modes = {fill: '填充', fit: '适应', stretch: '拉伸', center: '居中', tile: '平铺'};
export const libraryLimit = 12;
export const intervalLimit = 7 * 86400;

function validInterval({interval, unit}) {
    return [1, 60, 3600].includes(unit) && Number.isInteger(interval) && interval >= 1 && interval*unit <= intervalLimit;
}

export function settingsFrom(value = {}) {
    const ids = new Set(presets.map(item => item.id));
    const library = [];
    for (const item of Array.isArray(value?.library) ? value.library : []) {
        if (typeof item?.id !== 'string' || !/^image-[\w-]+$/.test(item.id) || ids.has(item.id)
            || typeof item.name !== 'string' || !(item.thumbnail instanceof Blob)) continue;
        ids.add(item.id);
        library.push({id: item.id, name: item.name.slice(0,100), thumbnail: item.thumbnail,
            url: typeof item.url === 'string' ? item.url : ''});
        if (library.length === libraryLimit) break;
    }
    const playlist = [...new Set(Array.isArray(value?.playlist) ? value.playlist.filter(id => ids.has(id)) : [])];
    const selected = ids.has(value?.selected) ? value.selected : 'lake';
    const rotate = value?.rotate === true && playlist.length >= 2;
    const timed = value && validInterval(value);
    return {
        library, playlist, rotate,
        selected: rotate && !playlist.includes(selected) ? playlist[0] : selected,
        mode: typeof value?.mode === 'string' && Object.hasOwn(modes, value.mode) ? value.mode : 'fill',
        interval: timed ? value.interval : 30, unit: timed ? value.unit : 60,
        startedAt: Number.isSafeInteger(value?.startedAt) ? value.startedAt : 0,
    };
}

// 以应用设置的时刻为起点。后台标签页无需唤醒，也不需要每次轮换都写数据库。
export function rotationAt(settings, now) {
    const {selected, rotate, playlist, startedAt, interval, unit} = settings;
    if (!rotate) return {id: selected};
    const period = interval * unit * 1000;
    const elapsed = Math.max(0, now - startedAt);
    const index = (playlist.indexOf(selected) + Math.floor(elapsed / period)) % playlist.length;
    return {id: playlist[index], delay: period - elapsed % period};
}

async function decode(source) {
    const image = new Image();
    const blob = source instanceof Blob;
    if (!blob && !source) throw new Error('壁纸缓存已丢失');
    image.src = blob ? URL.createObjectURL(source) : source;
    try {
        await image.decode();
        return image;
    } finally {
        if (blob) URL.revokeObjectURL(image.src);
    }
}

export function createWallpaper(scene, {
    store = wallpaperStore, load = decode, prepare = prepareWallpaperImage, clock = window,
} = {}) {
    const state = reactive({
        draft: null, ready: false, loading: false, saving: false, importing: false,
        error: '', preview: 0, failed: false,
    });
    let saved = settingsFrom();
    let timer, request, revision = 0, currentId, currentImage, hidden = false;
    const added = new Map();

    function pause() {
        clock.clearTimeout(timer);
        revision++;
    }

    async function show(id, mode) {
        const token = ++revision;
        state.loading = true;
        state.failed = false;
        try {
            let image = null;
            if (id === currentId) image = currentImage;
            else if (id !== 'lake') {
                const preset = presets.find(item => item.id === id);
                const source = preset?.url || added.get(id) || await store.read(id);
                if (token !== revision) return;
                image = await load(source);
            }
            if (token !== revision) return;
            // 仅已保存的选择和自动轮换更新首屏，弹窗中的临时预览不落盘。
            scene.setWallpaper(image, mode, state.draft ? undefined : id);
            currentImage = image;
            currentId = id;
            state.preview++;
        } catch {
            if (token !== revision) return;
            state.failed = true;
            state.error = '壁纸加载失败，请重新添加图片或选择其他壁纸';
            if (!currentId) scene.setWallpaper(null, 'fill', 'lake');
        } finally {
            if (token === revision) state.loading = false;
        }
    }

    async function resume() {
        pause();
        if (hidden || state.draft || !state.ready) return;
        const {id, delay} = rotationAt(saved, clock.Date.now());
        if (delay) timer = clock.setTimeout(resume, delay);
        await show(id, saved.mode);
    }

    async function start() {
        try { saved = settingsFrom(await store.read()); }
        catch { state.error = '浏览器无法读取壁纸设置，请检查网站存储权限'; }
        state.ready = true;
        await resume();
    }

    function visibility(isHidden) {
        hidden = isHidden;
        if (!state.draft) return resume();
    }

    function open() {
        pause();
        const draft = settingsFrom(saved);
        draft.selected = rotationAt(saved, clock.Date.now()).id;
        state.draft = draft;
        return show(draft.selected, draft.mode);
    }

    function close() {
        request?.abort();
        request = null;
        state.importing = false;
        state.draft = null;
        state.error = '';
        added.clear();
        return resume();
    }

    function select(id) {
        const draft = state.draft;
        if (draft.rotate && !draft.playlist.includes(id)) draft.playlist.push(id);
        draft.selected = id;
        state.error = '';
        return show(id, draft.mode);
    }

    function changeMode(mode) {
        state.draft.mode = mode;
        return show(state.draft.selected, mode);
    }

    function reset() {
        state.draft = settingsFrom({library: state.draft.library});
        return select('lake');
    }

    function rotate(enabled) {
        const draft = state.draft;
        draft.rotate = enabled;
        if (!enabled) return;
        if (!draft.playlist.length) draft.playlist = [...presets, ...draft.library].map(item => item.id);
        if (!draft.playlist.includes(draft.selected)) draft.playlist.push(draft.selected);
    }

    function toggle(id) {
        const draft = state.draft;
        if (!draft.playlist.includes(id)) {
            draft.playlist.push(id);
            if (!draft.playlist.includes(draft.selected)) return select(id);
        } else {
            draft.playlist = draft.playlist.filter(key => key !== id);
            if (draft.selected === id && draft.playlist.length) return select(draft.playlist[0]);
        }
    }

    function remove(id) {
        const draft = state.draft;
        draft.library = draft.library.filter(item => item.id !== id);
        draft.playlist = draft.playlist.filter(key => key !== id);
        added.delete(id);
        if (draft.selected === id) return select(draft.rotate && draft.playlist[0] || 'lake');
    }

    async function add(sources) {
        const controller = request = new AbortController();
        const {library} = state.draft;
        state.error = '';
        state.importing = true;
        try {
            for (const source of sources) {
                const url = typeof source === 'string' ? normalizeWallpaperUrl(source) : '';
                const cached = url && library.find(item => item.url === url);
                if (cached) return await select(cached.id);
                if (library.length >= libraryLimit) throw new Error('壁纸库已满，请先移除一张图片');
                const {blob, thumbnail} = await prepare(url || source, controller.signal);
                if (request !== controller) return;
                const id = 'image-' + crypto.getRandomValues(new Uint32Array(4)).join('-');
                const name = url ? new URL(url).hostname : source.name.slice(0,100);
                added.set(id, blob);
                library.push({id, name, thumbnail, url});
                await select(id);
                if (request !== controller || state.failed) return;
            }
        } catch (error) {
            if (request === controller) state.error = error.message;
        } finally {
            if (request === controller) {
                request = null;
                state.importing = false;
            }
        }
    }

    function validation() {
        const draft = state.draft;
        if (!draft?.rotate) return '';
        if (!validInterval(draft)) return '请输入 1 秒到 7 天之间的整数间隔';
        if (draft.playlist.length < 2) return '请至少勾选两张壁纸用于轮换';
        return '';
    }

    async function apply() {
        if (state.loading || state.failed || state.importing || state.saving || validation()) return;
        state.saving = true;
        try {
            const settings = settingsFrom(state.draft);
            settings.startedAt = clock.Date.now();
            await store.save(settings, added);
            saved = settings;
            await close();
        } catch {
            state.error = '壁纸未保存，请检查浏览器存储权限或剩余空间后重试';
        } finally {
            state.saving = false;
        }
    }

    function dispose() {
        pause();
        request?.abort();
        request = null;
        added.clear();
    }

    return {state, start, visibility, open, close, select, changeMode, reset, rotate, toggle, remove, add, validation, apply, dispose};
}
