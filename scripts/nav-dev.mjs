import { watch } from 'node:fs';
import * as modules from 'node:module';
import { setTimeout as delay } from 'node:timers/promises';
import { resolve } from './nav-resolve.mjs';

// 这个模块由本地 Node 进程直接加载，首页和 API 共用同一个监听器。
if (modules.registerHooks) modules.registerHooks({ resolve });
else modules.register('./nav-resolve.mjs', import.meta.url);

const lib = new URL('../lib/', import.meta.url);
const changes = new Set();
let timer;
let revision = 0;
let current = load(true);

async function load(reloadPage, previous) {
    const version = process.pid + '-' + ++revision;
    const [app, styles] = await Promise.all([
        import(new URL('nav-entry.js?navDev=' + version, lib)),
        import(new URL('nav-styles.js?navDev=' + version, lib)),
    ]);
    return { serve: app.serve, code: reloadPage ? version : previous.code, version, css: styles.navigationStyles };
}

watch(lib, { persistent: false }, (_, file) => {
    if (file && !file.endsWith('.js')) return;
    changes.add(file);
    clearTimeout(timer);
    timer = setTimeout(() => {
        const reloadPage = changes.size !== 1 || !changes.has('nav-styles.js');
        changes.clear();
        current = current.then(async previous => {
            try {
                return await load(reloadPage, previous);
            } catch (error) {
                console.error('[nav-dev] 加载失败，暂时保留上次可用的版本', error);
                return previous;
            }
        });
    }, 120);
});

// 一个长轮询只检查内存中的版本，不访问 Blob，也不需要额外的端口。
async function poll(params) {
    const deadline = Date.now() + 15000;
    let app = await current;
    while (params.get('version') === app.version && Date.now() < deadline) {
        await delay(250);
        app = await current;
    }
    const reload = params.get('code') !== app.code;
    const css = !reload && params.get('version') !== app.version ? app.css : undefined;
    return Response.json({ version: app.version, reload, css }, { headers: { 'Cache-Control': 'no-store' } });
}

// 仅注入到本地开发页面。样式就地替换，脚本或模板变更后刷新页面。
async function watchPage(code, version) {
    for (;;) {
        try {
            const params = new URLSearchParams({ code, version });
            const response = await fetch('/__nav_dev?' + params, { cache: 'no-store' });
            if (!response.ok) throw new Error('开发服务正在重建');
            const update = await response.json();
            if (update.reload) return location.reload();
            if (update.css !== undefined) document.getElementById('nav-styles').textContent = update.css;
            version = update.version;
        } catch {
            await new Promise(done => setTimeout(done, 1000));
        }
    }
}

export async function serveDev(context) {
    const url = new URL(context.request.url);
    if (url.pathname === '/__nav_dev') return poll(url.searchParams);
    const app = await current;
    if (url.pathname !== '/' && url.pathname !== '/index.html') return app.serve(context);

    const request = new Request(context.request);
    request.headers.delete('If-None-Match');
    const response = await app.serve({ ...context, request });
    if (!response.headers.get('content-type')?.includes('text/html')) return response;
    const script = `<script>(${watchPage})("${app.code}", "${app.version}");</script>`;
    const html = (await response.text()).replace('</body>', () => script + '</body>');
    const headers = new Headers(response.headers);
    headers.set('Cache-Control', 'no-store');
    headers.delete('ETag');
    return new Response(html, { status: response.status, headers });
}
