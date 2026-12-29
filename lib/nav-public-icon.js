import { createHmac, timingSafeEqual } from 'node:crypto';
import dns from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import { BlockList, isIP } from 'node:net';

const maxBytes = 512 * 1024;
const fallback = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#657b91" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/></svg>';

// 只给公开书签中指定的原始 URL 签名，和其他使用同一密钥的业务分开。
export function signIcon(url, secret) {
    return createHmac('sha256', secret).update('nav-public-icon:v1\0').update(url)
        .digest().subarray(0, 16).toString('base64url');
}

const blocked = new BlockList();
for (const range of [
    '0.0.0.0/8', '10.0.0.0/8', '100.64.0.0/10', '127.0.0.0/8', '169.254.0.0/16',
    '172.16.0.0/12', '192.0.0.0/24', '192.0.2.0/24', '192.88.99.0/24', '192.168.0.0/16',
    '198.18.0.0/15', '198.51.100.0/24', '203.0.113.0/24', '224.0.0.0/3',
    '2001::/23', '2001:db8::/32', '2002::/16', '3fff::/20',
]) {
    const [address, prefix] = range.split('/');
    blocked.addSubnet(address, Number(prefix), address.includes(':') ? 'ipv6' : 'ipv4');
}
blocked.addAddress('168.63.129.16'); // Azure 平台虚拟地址
const globalV6 = new BlockList();
globalV6.addSubnet('2000::', 3, 'ipv6');

function isPublic(address) {
    if (isIP(address) === 4) return !blocked.check(address);
    return isIP(address) === 6 && globalV6.check(address, 'ipv6') && !blocked.check(address, 'ipv6');
}

function allowed(url) {
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port) return false;
    const host = url.hostname.replace(/^\[|\]$/g, '');
    if (isIP(host)) return isPublic(host);
    return host.includes('.') && !/(?:^|\.)(?:localhost|local|internal|home\.arpa)\.?$/.test(host);
}

// 在实际连接的 lookup 回调里校验并返回同一批 IP，避免校验后再次解析域名。
function publicLookup(host, options, done) {
    dns.lookup(host, { all: true, verbatim: false }, (error, addresses) => {
        if (error) return done(error);
        if (!addresses.length || addresses.some(item => !isPublic(item.address))) return done(new Error('非公开地址'));
        if (options.all) return done(null, addresses);
        done(null, addresses[0].address, addresses[0].family);
    });
}

const images = new Map([
    ['image/png', /^\x89PNG\r\n\x1a\n/], ['image/jpeg', /^\xff\xd8\xff/],
    ['image/gif', /^GIF8[79]a/], ['image/webp', /^RIFF....WEBP/s],
    ['image/bmp', /^BM/], ['image/avif', /^....ftyp(?:avif|avis)/s],
    ['image/x-icon', /^\0\0\x01\0/], ['image/ico', /^\0\0\x01\0/], ['image/vnd.microsoft.icon', /^\0\0\x01\0/],
    ['image/svg+xml', /^\s*<svg[\s/>]/i],
]);

async function download(url) {
    const signal = AbortSignal.timeout(4500);
    for (let hop = 0; hop <= 2; hop++) {
        if (!allowed(url)) return null;
        const client = url.protocol === 'https:' ? https : http;
        const response = await new Promise((resolve, reject) => {
            client.get(url, {
                signal, agent: false, lookup: publicLookup, rejectUnauthorized: true,
                headers: { Accept: 'image/*', 'Accept-Encoding': 'identity' },
            }, resolve).once('error', reject);
        });
        try {
            const { statusCode, headers } = response;
            if ([301, 302, 303, 307, 308].includes(statusCode) && headers.location) {
                const next = new URL(headers.location, url);
                if (url.protocol === 'https:' && next.protocol === 'http:') return null;
                url = next;
                continue;
            }
            const type = headers['content-type']?.split(';')[0].trim().toLowerCase();
            if (statusCode !== 200 || !images.has(type) || Number(headers['content-length']) > maxBytes) return null;
            const chunks = [];
            let size = 0;
            for await (const chunk of response) {
                size += chunk.length;
                if (size > maxBytes) return null;
                chunks.push(chunk);
            }
            const body = Buffer.concat(chunks, size);
            let prefix = body.subarray(0, 4096).toString('latin1');
            if (type === 'image/svg+xml') {
                prefix = prefix.replace(/^\xef\xbb\xbf/, '').replace(/<\?xml[^>]*\?>|<!--[^]*?-->|<!DOCTYPE\s+svg[^>]*>/gi, '');
            }
            return images.get(type).test(prefix) ? { body, type } : null;
        } finally {
            response.destroy();
        }
    }
}

export async function servePublicIcon(request, secret) {
    const denied = status => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
    if (request.method !== 'GET' && request.method !== 'HEAD') return denied(405);
    const params = new URL(request.url).searchParams;
    const src = params.get('src'), sig = params.get('sig');
    if (!secret || !src || !/^[\w-]{22}$/.test(sig) ||
        !timingSafeEqual(Buffer.from(sig), Buffer.from(signIcon(src, secret)))) return denied(403);
    let image;
    try { if (src.length <= 8192) image = await download(new URL(src)); }
    catch { /* 无效地址、上游超时或证书异常均使用本地图标，稍后允许重试。 */ }
    const ttl = image ? 604800 : 300;
    return new Response(request.method === 'HEAD' ? null : image?.body ?? fallback, { headers: {
        'Content-Type': image?.type ?? 'image/svg+xml',
        'Cache-Control': 'public, max-age=' + ttl + ', s-maxage=' + ttl,
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; sandbox",
        'X-Content-Type-Options': 'nosniff',
        'Cross-Origin-Resource-Policy': 'same-origin',
        'Referrer-Policy': 'no-referrer',
    } });
}
