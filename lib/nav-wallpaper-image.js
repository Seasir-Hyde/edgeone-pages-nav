const MAX_BYTES = 20 * 1024 * 1024;
const TOO_LARGE = '请选择不超过 20 MB 的壁纸';
const BAD_IMAGE = '无法读取图片，请选择有效的 JPEG、PNG、WebP 或 GIF 图片';

export function normalizeWallpaperUrl(input) {
    const value = typeof input === 'string' ? input.trim() : '';
    if (/^https:\/\//i.test(value) && value.length <= 2048) {
        try {
            const url = new URL(value);
            url.hash = '';
            if (!url.username && !url.password && url.href.length <= 2048) return url.href;
        } catch { /* 统一提示无效地址 */ }
    }
    throw new Error('请输入有效的 HTTPS 图片链接');
}

function checkCancelled(signal) {
    if (signal?.aborted) throw new DOMException('已取消加载壁纸', 'AbortError');
}

async function download(url, signal) {
    const request = new AbortController();
    const cancel = () => request.abort();
    const timeout = setTimeout(cancel, 20000);
    signal?.addEventListener('abort', cancel);
    try {
        const response = await fetch(url, {
            mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer', signal: request.signal,
        });
        if (!response.ok || (response.url && !response.url.startsWith('https://'))) {
            throw new Error('无法下载壁纸，请检查图片链接');
        }
        if (Number(response.headers.get('Content-Length')) > MAX_BYTES) throw new Error(TOO_LARGE);
        // 限制实际收到的字节数，避免没有 Content-Length 的响应撑满内存。
        if (!response.body?.getReader) return await response.blob();
        const reader = response.body.getReader();
        const chunks = [];
        let size = 0;
        while (true) {
            const {done, value} = await reader.read();
            if (done) return new Blob(chunks);
            size += value.byteLength;
            if (size > MAX_BYTES) throw new Error(TOO_LARGE);
            chunks.push(value);
        }
    } catch (error) {
        checkCancelled(signal);
        if (request.signal.aborted) throw new Error('壁纸下载超时，请重试');
        if (error instanceof TypeError) throw new Error('无法加载在线壁纸，请检查网络或使用允许跨域访问的图片链接');
        throw error;
    } finally {
        clearTimeout(timeout);
        signal?.removeEventListener('abort', cancel);
        request.abort();
    }
}

// 只交给浏览器解码受支持的位图，不信任文件扩展名或远端声明的类型。
async function rasterFile(file) {
    if (!(file instanceof Blob) || !file.size) throw new Error(BAD_IMAGE);
    if (file.size > MAX_BYTES) throw new Error(TOO_LARGE);
    const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const tag = String.fromCharCode(...header);
    let type;
    if (tag.startsWith('\xff\xd8\xff')) type = 'image/jpeg';
    else if (tag.startsWith('\x89PNG\r\n\x1a\n')) type = 'image/png';
    else if (/^GIF8[79]a/.test(tag)) type = 'image/gif';
    else if (tag.startsWith('RIFF') && tag.endsWith('WEBP')) type = 'image/webp';
    else throw new Error(BAD_IMAGE);
    return file.slice(0, file.size, type);
}

function draw(canvas, image, width, height) {
    canvas.width = Math.max(1, Math.floor(width));
    canvas.height = Math.max(1, Math.floor(height));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('当前浏览器无法处理壁纸图片');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
}

async function drawWallpaper(canvas, raster, signal) {
    const image = new Image();
    const url = URL.createObjectURL(raster);
    try {
        // 先读尺寸，再直接缩放到目标画布，避免创建原尺寸画布。
        await new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = () => reject(new Error(BAD_IMAGE));
            signal?.addEventListener('abort', image.onerror);
            image.src = url;
        });
        checkCancelled(signal);
        const w = image.naturalWidth, h = image.naturalHeight;
        if (!w || !h) throw new Error(BAD_IMAGE);
        if (w * h > 32_000_000) throw new Error('图片分辨率过高，请选择不超过 3200 万像素的图片');
        const scale = Math.min(1, 2560 / Math.max(w, h), Math.sqrt(4_000_000 / (w * h)));
        draw(canvas, image, w * scale, h * scale);
    } finally {
        signal?.removeEventListener('abort', image.onerror);
        image.removeAttribute('src');
        URL.revokeObjectURL(url);
    }
}

async function encode(canvas) {
    const write = type => new Promise(resolve => canvas.toBlob(resolve, type, 0.86));
    let blob = await write('image/webp');
    // 部分浏览器不支持 WebP 编码，会回退为体积较大的 PNG。
    if (blob?.type === 'image/png' && blob.size > 512 * 1024) blob = await write('image/jpeg');
    if (!blob?.size) throw new Error('图片压缩失败，请更换图片重试');
    return blob;
}

export async function prepareWallpaperImage(source, signal) {
    checkCancelled(signal);
    const file = typeof source === 'string' ? await download(normalizeWallpaperUrl(source), signal) : source;
    const raster = await rasterFile(file);
    checkCancelled(signal);
    const canvas = document.createElement('canvas');
    try {
        await drawWallpaper(canvas, raster, signal);
        const {width, height} = canvas;
        const blob = await encode(canvas);
        checkCancelled(signal);
        const scale = 240 / Math.max(width, height);
        if (scale >= 1) return {blob, thumbnail: blob, width, height};
        const thumb = document.createElement('canvas');
        draw(thumb, canvas, width * scale, height * scale);
        const thumbnail = await encode(thumb);
        checkCancelled(signal);
        return {blob, thumbnail, width, height};
    } catch (error) {
        checkCancelled(signal);
        throw error;
    } finally {
        canvas.width = canvas.height = 0;
    }
}
