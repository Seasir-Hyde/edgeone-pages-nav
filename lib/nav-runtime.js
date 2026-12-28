// 只认本地 Makers 启动的 Node 进程，不用请求域名或请求头判断环境。
export const isLocalMakersDev = typeof process !== 'undefined'
    && process.env.NODE_ENV === 'development'
    && process.argv[1]?.replaceAll('\\', '/').endsWith('/.edgeone/cloud-functions/api-node/index.mjs');
