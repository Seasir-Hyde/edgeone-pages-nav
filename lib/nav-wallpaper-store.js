// 配置和缩略图一起读取，原图按需读取。一个事务同时提交设置和图片，写满时一并回滚。
function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('navWallpaper', 1);
        request.onupgradeneeded = () => request.result.createObjectStore('wallpapers');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function transaction(mode, run) {
    const db = await openDatabase();
    try {
        return await new Promise((resolve, reject) => {
            const tx = db.transaction('wallpapers', mode);
            tx.onabort = () => reject(tx.error);
            const request = run(tx.objectStore('wallpapers'));
            tx.oncomplete = () => resolve(request?.result);
        });
    } finally {
        db.close();
    }
}

export const wallpaperStore = {
    read(key = 'settings') {
        return transaction('readonly', store => store.get(key));
    },
    save(settings, added) {
        return transaction('readwrite', store => {
            const keep = new Set(settings.library.map(item => item.id));
            const keys = store.getAllKeys();
            keys.onsuccess = () => {
                for (const key of keys.result) {
                    if (key !== 'settings' && !keep.has(key)) store.delete(key);
                }
            };
            store.put(settings, 'settings');
            for (const [id, blob] of added) {
                if (keep.has(id)) store.put(blob, id);
            }
        });
    },
};
