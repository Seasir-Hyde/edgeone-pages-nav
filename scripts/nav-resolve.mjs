// Node 的模块缓存按 URL 区分。把入口版本传给相对依赖，第三方包仍走默认缓存。
export function resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('.') && context.parentURL?.includes('?navDev=')) {
        const url = new URL(specifier, context.parentURL);
        url.searchParams.set('navDev', new URL(context.parentURL).searchParams.get('navDev'));
        specifier = url.href;
    }
    return nextResolve(specifier, context);
}
