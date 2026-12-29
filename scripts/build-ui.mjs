import { build, context } from 'esbuild';
import { parse, compileScript } from 'vue/compiler-sfc';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { basename } from 'node:path';

// Cloud Functions 只加载预先打包的浏览器资源，运行时无需编译 Vue 模板。
const options = {
    entryPoints: ['ui/main.js'],
    bundle: true,
    loader: { '.svg': 'dataurl' },
    platform: 'browser',
    // 本地 Makers 会移除脚本响应中的 export {...}，首页通过全局 NavUI 启动。
    format: 'iife',
    globalName: 'NavUI',
    target: 'es2020',
    minify: true,
    write: false,
    outdir: 'dist',
    define: {
        'process.env.NODE_ENV': '"production"',
        __VUE_OPTIONS_API__: 'true',
        __VUE_PROD_DEVTOOLS__: 'false',
        __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
    },
    plugins: [{
        name: 'nav-ui',
        setup(builder) {
            builder.onLoad({ filter: /\.vue$/ }, async ({path}) => {
                const {descriptor, errors} = parse(await readFile(path, 'utf8'), {filename: path});
                if (errors.length) throw errors[0];
                const script = compileScript(descriptor, {id: basename(path), inlineTemplate: true});
                return {contents: script.content, loader: 'js'};
            });
            builder.onEnd(async result => {
                if (result.errors.length) return;
                const parts = result.outputFiles.map(file => {
                    const ext = file.path.endsWith('.css') ? 'css' : 'js';
                    const hash = createHash('sha256').update(file.contents).digest('hex').slice(0, 16);
                    return [ext, {url: '/api/nav-ui-' + hash + '.' + ext, content: file.text}];
                });
                const logo = 'data:image/svg+xml,' + encodeURIComponent(await readFile('assets/hyed.svg', 'utf8'));
                await writeFile('lib/nav-ui.generated.js',
                    'export const uiAssets = ' + JSON.stringify({ ...Object.fromEntries(parts), logo }) + ';\n');
                console.log('导航组件已构建', parts.map(([ext, asset]) => ext + ' ' + Math.ceil(asset.content.length / 1024) + ' KB').join(', '));
            });
        },
    }],
};

if (process.argv.includes('--watch')) await (await context(options)).watch();
else await build(options);
