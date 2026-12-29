export const DEFAULT_EXPORT_FORMAT = 'json';

export const exportFormats = [
    {
        value: 'json', description: '备份和恢复完整配置',
        type: 'application/json', serialize: data => JSON.stringify(data, null, 2),
    },
    {
        value: 'html', description: '导入 Chrome 或 Edge 书签',
        type: 'text/html;charset=utf-8', serialize: serializeBookmarks,
    },
    {
        value: 'txt', description: '紧凑 JSON，兼容 Blob 备份',
        type: 'text/plain;charset=utf-8', serialize: serializeBackup,
    },
];

// 没有保存过配置时接口返回 {}，TXT 备份导入时需要明确的 categories 字段。
function serializeBackup(data) {
    return JSON.stringify({...data, categories: data.categories ?? {}});
}

function escapeHtml(value) {
    return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;').replaceAll("'", '&#39;').replace(/\r\n?|\n/g, '&#10;');
}

// Chrome / Edge 使用 Netscape 书签格式，每个分类对应一个文件夹。
function serializeBookmarks(data) {
    const lines = [
        '<!DOCTYPE NETSCAPE-Bookmark-file-1>',
        '<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">',
        '<TITLE>Bookmarks</TITLE>',
        '<H1>Bookmarks</H1>',
        '<DL><p>',
    ];
    for (const [name, category] of Object.entries(data.categories || {})) {
        lines.push('    <DT><H3>' + escapeHtml(name) + '</H3>', '    <DL><p>');
        // 导出接口直接返回存储数据，旧版分类是书签数组。
        const links = Array.isArray(category) ? category : category.links;
        for (const link of links) {
            let url;
            try { url = new URL(link.url); } catch { continue; }
            if (url.protocol !== 'http:' && url.protocol !== 'https:') continue;
            lines.push('        <DT><A HREF="' + escapeHtml(url.href) + '">' + escapeHtml(link.name) + '</A>');
            if (link.tips) lines.push('        <DD>' + escapeHtml(link.tips));
        }
        lines.push('    </DL><p>');
    }
    lines.push('</DL><p>');
    return lines.join('\n') + '\n';
}

export function createExportFile(data, format = DEFAULT_EXPORT_FORMAT, date = new Date()) {
    const option = exportFormats.find(item => item.value === format);
    if (!option) throw new RangeError('不支持的导出格式');
    const name = 'nav_export_' + date.toISOString().slice(0, 10) + '.' + option.value;
    return new File([option.serialize(data)], name, { type: option.type });
}
