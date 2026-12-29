// 把 EdgeOne Blob 包装成项目内部使用的 KV 接口（get / put / delete / list）。
// 单独放在这里，方便单元测试；真正注入见 blob-kv.js。
export function createBlobKV(store) {
    return {
        async get(key, type) {
            const value = await store.get(key, {
                type: type === 'json' ? 'json' : 'text',
                consistency: 'strong',
            });
            return value === undefined ? null : value;
        },

        async put(key, value) {
            const text = typeof value === 'string' ? value : String(value);
            await store.set(key, text);
        },

        async delete(key) {
            await store.delete(key);
        },

        // 写入互斥依赖完整且强一致的列举，残留分页游标时不能视为已列完。
        async list({ prefix = '', cursor } = {}) {
            const { blobs, cursor: next } = await store.list({ prefix, cursor, paginate: true, consistency: 'strong' });
            return {
                keys: (blobs || []).map((b) => ({ name: b.key })),
                complete: !next,
                cursor: next || '',
            };
        },
    };
}
