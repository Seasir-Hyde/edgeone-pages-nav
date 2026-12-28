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
