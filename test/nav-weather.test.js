import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { navigationScript } from '../lib/nav-interactions.js';

function weatherPage(fetch) {
    const element = {hidden: true, textContent: ''};
    const layout = {showWeather: true};
    const timers = new Map();
    const update = runInNewContext(navigationScript + '\nupdateWeather', {
        document: {getElementById: id => id === 'nav-weather' ? element : null},
        history: {}, matchMedia: () => ({matches: false}), ui: {layout},
        fetch, AbortController,
        setTimeout: (callback, delay) => { timers.set(callback, delay); return callback; },
        clearTimeout: callback => timers.delete(callback),
    });
    return {element, layout, timers, update};
}

const sample = {city: '广州市', district: '天河区', weather: '晴', temperature: 7};

test('使用访客 IP 查询天气，显示城市、区、天气和温度，修改其他设置不重复请求', async () => {
    const requests = [];
    const {element, timers, update} = weatherPage(async (url, options) => {
        requests.push({url, options});
        return Response.json(sample);
    });
    await update();
    await update();
    assert.equal(requests.length, 1);
    assert.equal(requests[0].url, 'https://uapis.cn/api/v1/misc/weather');
    assert.equal(requests[0].options.credentials, 'omit');
    assert.equal(element.textContent, '广州市 天河区 · 晴 · 7°C');
    assert.deepEqual([...timers.values()], [15 * 60 * 1000]);
});

test('零度和负温度正常显示，缺失温度或接口限流时安排重试', async () => {
    for (const temperature of [0, '-1.5']) {
        const {element, update} = weatherPage(async () => Response.json({...sample, temperature}));
        await update();
        assert.ok(element.textContent.endsWith(temperature + '°C'));
    }
    for (const response of [Response.json({...sample, temperature: null}), new Response(null, {status: 429})]) {
        const {element, timers, update} = weatherPage(async () => response);
        await update();
        assert.match(element.textContent, /重试/);
        assert.deepEqual([...timers.values()], [60000]);
    }
});

test('关闭天气会取消请求，迟到的响应不会覆盖重新开启后的数据', async () => {
    let finish, signal;
    const pending = new Promise(resolve => { finish = resolve; });
    const {element, layout, timers, update} = weatherPage((url, options) => {
        if (signal) return Response.json(sample);
        signal = options.signal;
        return pending;
    });
    const first = update();
    layout.showWeather = false;
    await update();
    assert.ok(signal.aborted && element.hidden);
    layout.showWeather = true;
    await update();
    finish(Response.json({...sample, temperature: 25}));
    await first;
    assert.equal(element.textContent, '广州市 天河区 · 晴 · 7°C');
    layout.showWeather = false;
    await update();
    assert.equal(timers.size, 0);
});
