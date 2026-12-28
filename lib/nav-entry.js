import { handleFetch } from './nav-worker.js';
import { installBlobKV } from './blob-kv.js';

// 首页和 API 入口共用同一份请求处理逻辑。
export async function serve(context) {
    try {
        installBlobKV();
    } catch (error) {
        console.error('[cf-nav] Blob 初始化失败:', error);
    }

    const request = context.request;
    if (context.clientIp) {
        try { request.__navClientIp = context.clientIp; } catch { /* ignore */ }
    }
    const pending = [];
    const ctx = {
        waitUntil: (p) => {
            if (typeof context.waitUntil === 'function') return context.waitUntil(p);
            pending.push(Promise.resolve(p).catch(() => {}));
        },
    };
    const response = await handleFetch(request, context.env || {}, ctx);
    if (pending.length > 0) await Promise.allSettled(pending);
    return response;
}

export async function handleEdgeOne(context) {
    // 仅本地 Makers 开发进程从项目目录加载源码，线上始终使用打包后的入口。
    if (process.env.NODE_ENV === 'development' && process.argv[1]?.replaceAll('\\', '/').endsWith('/.edgeone/cloud-functions/api-node/index.mjs')) {
        const { pathToFileURL } = await import('node:url');
        const dev = await import(pathToFileURL('scripts/nav-dev.mjs').href);
        return dev.serveDev(context);
    }
    return serve(context);
}
