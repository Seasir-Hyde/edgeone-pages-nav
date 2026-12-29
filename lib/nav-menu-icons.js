import { isIconifyId } from './nav-menus.js';

// Icônes 支持复制图标名、路径和详情链接。菜单中统一保存图标名。
export function readIconifyId(value) {
    let id = value.trim();
    if (id.startsWith('https://icones.js.org/collection/')) {
        id = new URL(id).searchParams.get('icon') || '';
    }
    id = id.replace('/', ':');
    return isIconifyId(id) ? id : '';
}

export async function searchMenuIcons(query, signal) {
    const id = readIconifyId(query);
    if (id) return [id];
    // 只将搜索框里的关键词传给搜索服务，不发送粘贴的网址或其他配置。
    if (!/^[a-z0-9 -]{1,64}$/i.test(query)) return [];
    const params = new URLSearchParams({query, limit: '32'});
    const response = await fetch('https://api.iconify.design/search?' + params, {
        signal, credentials: 'omit', referrerPolicy: 'no-referrer',
    });
    if (!response.ok) throw new Error('图标搜索失败');
    const {icons} = await response.json();
    return [...new Set(icons.slice(0, 32).filter(isIconifyId))];
}

// 只在浏览器本地缩放上传的菜单图标。
export async function resizeMenuImage(file) {
    const image = new Image();
    image.src = URL.createObjectURL(file);
    try {
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 48;
        const scale = 48 / Math.max(image.naturalWidth, image.naturalHeight);
        const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
        canvas.getContext('2d').drawImage(image, (48 - w) / 2, (48 - h) / 2, w, h);
        return canvas.toDataURL('image/png');
    } finally {
        URL.revokeObjectURL(image.src);
    }
}
