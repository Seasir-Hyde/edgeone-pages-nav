import { createHash } from 'node:crypto';
import { gzip } from 'node:zlib';
import { promisify } from 'node:util';
import { uiAssets } from './nav-ui.generated.js';
import { landscapeWorkerScript } from './nav-landscape.js';

const compress = promisify(gzip);
const workerHash = createHash('sha256').update(landscapeWorkerScript).digest('hex').slice(0, 16);
export const landscapeWorkerUrl = '/api/nav-ui-' + workerHash + '.js';
const assets = new Map([
    uiAssets.js, uiAssets.css, ...(uiAssets.chunks ?? []),
    {url: landscapeWorkerUrl, content: landscapeWorkerScript},
].map(asset => [asset.url, asset]));

function acceptsGzip(request) {
    const encodings = (request.headers.get('Accept-Encoding') || '').toLowerCase().split(',');
    return encodings.some(value => /^\s*gzip\s*(?:;\s*q\s*=\s*(?:1(?:\.0*)?|0?\.\d*[1-9]\d*))?\s*$/.test(value));
}

// 只缓存固定构建资源的压缩结果。HTML 先校验最新公开内容，缓存仍保存未编码的正文。
export async function serveAsset(request, pathname) {
    const asset = assets.get(pathname);
    if (!asset) return null;
    const headers = {
        'Content-Type': pathname.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'text/css; charset=utf-8',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
        'Vary': 'Accept-Encoding',
    };
    if (!acceptsGzip(request)) return new Response(asset.content, {headers});
    headers['Content-Encoding'] = 'gzip';
    asset.gzip ??= compress(asset.content);
    return new Response(await asset.gzip, {headers});
}

export function encodeHtml(request, response) {
    response.headers.set('Vary', 'Accept-Encoding');
    if (!response.body || !acceptsGzip(request)) return response;
    response.headers.set('Content-Encoding', 'gzip');
    response.headers.delete('Content-Length');
    return new Response(response.body.pipeThrough(new CompressionStream('gzip')), response);
}
