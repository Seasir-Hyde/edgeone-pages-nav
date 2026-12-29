// Worker 和不支持离屏画布的浏览器共用同一套绘制逻辑。
const lakePainter = String.raw`
  const clamp = (v, a=0, b=1) => Math.max(a, Math.min(b,v));
  const mix = (a,b,t) => a + (b-a)*t;

  // 固定种子保证昼夜的山脊一致。像素循环按时间分片，批量画布指令后用 yield true
  // 提前结束本轮，让浏览器有机会提交绘制，避免读取倒影时才集中处理所有图层。
  function* landscape(land, night, narrow, ratio) {
    let seed = 72139;
    const random = () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
    const field = Float32Array.from({length:65536},random);
    yield;
    function noise(x,y) {
      const i = Math.floor(x), j = Math.floor(y);
      let u=x-i, v=y-j;
      u *= u*(3-2*u); v *= v*(3-2*v);
      const k = (i&255) + (j&255)*256;
      return mix(mix(field[k],field[(k+1)&65535],u),
        mix(field[(k+256)&65535],field[(k+257)&65535],u),v);
    }
    const H = land.height = narrow ? 1200 : 900;
    const W = land.width = clamp(Math.round(ratio*H),520,1680);
    const c = land.getContext('2d',{willReadFrequently:true});
    const water = Math.floor(H*(narrow ? .435 : .528));
    const sx=W*(narrow ? .849 : .859), sy=H*(narrow ? .228 : .307);
    const unit = narrow ? .75 : .9;
    const shade = (a,b) => night ? b : a;
    function gradient(stops, from=0, to=H) {
      const g=c.createLinearGradient(0,from,0,to);
      stops.forEach(([at,color])=>g.addColorStop(at,color));
      return g;
    }
    function glow(x,y,r,colors,stretch=1) {
      c.save(); c.translate(x,y); c.scale(1,stretch);
      const gradient = c.createRadialGradient(0,0,0,0,0,r);
      colors.forEach(([at,color])=>gradient.addColorStop(at,color));
      c.fillStyle=gradient; c.fillRect(-r,-r,r*2,r*2); c.restore();
    }
    function circle(x,y,r,color) {
      c.fillStyle=color; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
    }
    c.fillStyle=gradient(shade(
      [[0,'#346698'],[.4,'#6d99bf'],[.6,'#aebdd1'],[.79,'#ffcead'],[1,'#ffd99e']],
      [[0,'#071536'],[.36,'#173569'],[.61,'#445e94'],[.84,'#8a88ad'],[1,'#fdada0']]
    ),0,water);
    c.fillRect(0,0,W,H);
    yield true;
    glow(sx,sy,.63*W,shade(
      [[0,'#ffecb6'],[.11,'#ffce95ec'],[.29,'#ffa98b9e'],[.57,'#f098993b'],[1,'#d59fc600']],
      [[0,'#95ceffb8'],[.25,'#6997e94d'],[.65,'#5248a033'],[1,'#873ed300']]
    ),narrow ? 1.08 : .51);
    yield true;
    glow(.43*W,.38*water,W*.46,[[0,shade('#154673a8','#0c143246')],[.48,shade('#19457755','#0c14321c')],[1,'#17356400']],water/W);
    // 各向异性噪声拉出薄云，云底接住落日的暖色。
    const sky = c.getImageData(0,0,W,water), pixels = sky.data;
    for(let y=0; y<water; y++) {
      if (y % 4 === 0) yield;
      skyRow(y);
    }
    function skyRow(y) {
      const h=y/water;
      for(let x=0; x<W; x++) {
        const u=x/W, k=(y*W+x)*4;
        const a=u*5, b=h*17 + (u-.53)**2 * 10 + .52*noise(u*8,h*11);
        const n=noise(a,b)*.52+noise(a*2.3,b*2.7)*.26+noise(a*5,b*6)*.14+noise(a*13,b*13)*.08;
        const wisps=clamp((n-.53)*3.5) * clamp((h-.08)*2) * (1-.75*Math.exp(-35*(u-.48)**2));
        const density=wisps*shade(.48,.24), tint=noise(a*3,b*6)*23;
        const grain=(random()-.5)*4;
        pixels[k]=mix(pixels[k],night?139:255,density)+grain;
        pixels[k+1]=mix(pixels[k+1],(night?132:206)+tint,density)+grain;
        pixels[k+2]=mix(pixels[k+2],(night?185:196)+tint,density)+grain;
      }
    }
    c.putImageData(sky,0,0);
    if(night) {
      for(let i=0;i<610;i++) {
        const x=random()*W,y=random()*water*.78, r=(.35+random()**4*1.1)*unit;
        c.globalAlpha=(1-y/water)*(.24+random()*.74);
        circle(x,y,r,'#eff8ff');
        if(r>1.2) glow(x,y,r*4,[[0,'#c1e7ffad'],[1,'#d1eeff00']]);
      }
      c.globalAlpha=1;
    }
    glow(sx,sy,210*unit,[[0,shade('#fffacd','#deecff')],[.25,shade('#ffe8a6aa','#a6d8ff82')],[1,shade('#ffd78700','#b5e2ff00')]]);
    circle(sx,sy,(night?27:31)*unit,shade('#fffde5','#f3f8ff'));
    if(!night) glow(sx,sy+18,360*unit,[[0,'#fff4c8a6'],[1,'#ffb57b00']],.12);
    // 保持中间低、两侧高，给时钟和搜索留出明亮的轮廓。
    const ranges = [
      [[.48,.54,.62,.57,.67,.71,.64,.75,.78,.71,.74,.66,.72,.79,.74,.68,.59], '#898fae','#425378',32,0],
      [[.55,.59,.63,.70,.72,.81,.8,.84,.79,.75,.84,.81,.85,.82,.78,.75,.67], '#647e9e','#283c68',24,0],
      [[.59,.68,.66,.75,.8,.85,.91,.89,.9,.88,.84,.88,.89,.87,.81,.79,.74], '#426889','#21355a',20,4],
      [[.72,.75,.79,.88,.89,.93,.96,.973,.98,.95,.94,.92,.915,.87,.875,.81,.78], '#28506c','#132648',14,10],
      [[.78,.83,.86,.94,.95,.986,1.02,1.04,1.03,1.02,.995,.963,.94,.955,.924,.881,.838], '#123b53','#0b1b35',11,21]
    ];
    function pine(x,y,h,w,color) {
      c.fillStyle=color; c.beginPath(); c.moveTo(x,y-h);
      for(let j=1;j<=6;j++) {
        const dx=w*j*(.08+random()*.09), dy=y-h*(1-j/6);
        c.lineTo(x+dx,dy); c.lineTo(x+dx*.33,dy-h*.035);
      }
      c.lineTo(x,y+1);
      for(let j=6;j>0;j--) {
        const dx=w*j*(.07+random()*.11), dy=y-h*(1-j/6);
        c.lineTo(x-dx,dy); c.lineTo(x-dx*.23,dy-h*.11);
      }
      c.closePath(); c.fill();
    }
    for (const [layer, [profile,day,moon,amplitude,trees]] of ranges.entries()) {
      yield true;
      const edge = new Float32Array(W);
      const rock = shade(day,moon);
      for(let x=0;x<W;x++) {
        const a=x/W*(profile.length-1), i=Math.floor(a);
        let y=mix(profile[i],profile[i+1],a-i)*water;
        for(let j=0;j<7;j++) y+=amplitude*1.45*(noise(x*2**j/61,11+layer*21+j)-.5)*.64**j;
        edge[x]=y;
      }
      c.beginPath(); c.moveTo(0,water);
      for(let x=0;x<W;x++) c.lineTo(x,edge[x]);
      c.lineTo(W,water); c.closePath();
      c.fillStyle=rock; c.fill(); c.save(); c.clip();
      for(let x=0;x<W;x+=2) {
        const light=clamp((edge[x]-edge[Math.min(W-1,x+10)])/14);
        c.globalAlpha=light*shade(.16,.11)*random();
        c.fillStyle=shade('#fff4db','#adc4ff');
        c.beginPath(); c.moveTo(x-1,edge[x]); c.lineTo(x+5,edge[x]-2);
        c.lineTo(x-23+random()*50,edge[x]+28+random()*43); c.fill();
      }
      yield true;
      c.globalAlpha=1;
      c.fillStyle=gradient([[0,'#ffffff00'],[1,shade('#ecdbd977','#8297cd45')]],Math.min(...edge),water+10);
      c.globalAlpha=layer >= 3 ? .29 : 1; c.fillRect(0,0,W,water); c.globalAlpha=1;
      if(layer<4) {
        c.globalAlpha=[1,.83,.53,.19][layer];
        glow(sx,sy,660*unit,[[0,shade('#ffc888','#bddfff')],[.42,shade('#f696817d','#9ba3ff40')],[1,'#f8bba000']],.75);
      }
      c.restore();
      if (!trees) continue;
      yield true;
      for(let x=0;x<W;x+=1.2) {
        const y=edge[Math.floor(x)]; if(y>=water) continue;
        const h=trees*(.21+random()**2)*unit;
        pine(x,y+2,h,h*.21,rock);
      }
    }
    // 用倒影和分层波纹表现湖水，中心保留月光或夕照。
    yield true;
    const source=c.getImageData(0,0,W,water).data;
    const lake=c.createImageData(W,H-water), dest=lake.data;
    const far=night?[55,71,118]:[112,148,174], near=night?[4,16,36]:[12,45,67];
    for(let y=water;y<H;y++) {
      if (y % 4 === 0) yield;
      lakeRow(y);
    }
    function lakeRow(y) {
      const t=(y-water)/(H-water), depth=Math.pow(t,.66);
      const paint=far.map((v,i)=>mix(v,near[i],depth));
      for(let x=0;x<W;x++) {
        const wave=noise(x*.021,y*.49)-.5, rip=noise(x*.074,y*1.41)-.5;
        const r=wave*1.4+rip*.63, k=((y-water)*W+x)*4;
        const xx=clamp(Math.round(x+r*(2+t*33)),0,W-1);
        const yy=clamp(Math.round(water-1-(y-water)*.86+r*(7+57*t)),0,water-1);
        const sample=(yy*W+xx)*4;
        const g=clamp(1-Math.abs(x-sx+r*80*t)/(unit*(69+t*117)))**2;
        const reflection=(.68-t*.61)*(1-t*.61);
        const specular=g*(Math.max(0,wave+rip-.32)**2*3.2+.18)*(1-t)*shade(1,.64);
        const shine=(r*(8+12*t)+(random()-.5)*4);
        dest[k]=mix(paint[0],source[sample],reflection)+shine+specular*shade(255,143);
        dest[k+1]=mix(paint[1],source[sample+1],reflection)+shine+specular*shade(210,191);
        dest[k+2]=mix(paint[2],source[sample+2],reflection)+shine+specular*shade(135,255);
        dest[k+3]=255;
      }
    }
    c.putImageData(lake,0,water);
    for(let i=0;i<1700;i++) {
      const y=random()**1.7, x=random()*W, w=1+random()*(7+y*73);
      c.fillStyle=random()>.4?'#fcf2da':'#122841'; c.globalAlpha=.022+random()*.10;
      c.fillRect(x,water+y*(H-water),w,.35+y*.9);
    }
    c.globalAlpha=1;
    // 前景松林的两片岸线和雁群。
    for(const side of [0,1]) {
      const size=side ? .19 : .24;
      const end=Math.floor(W*size);
      const ink=shade('#0b2b40','#07172d');
      for(let i=0;i<end;i++) {
        const x=side?W-1-i:i, f=i/end;
        const ground=water+H*(side ? .124 : .074)-H*.021*(1-f);
        const h=unit*((1-f)**1.45*(86+noise(i/44,34)*66)+noise(i/28,5)*11);
        c.fillStyle=ink; c.fillRect(x,ground-h*.5,1.3,h*.5+1);
        c.fillStyle=shade('#0c2d42ac','#07172daa');
        c.fillRect(x,ground,1.2,h*.39*random());
        if(random()>.56) pine(x,ground-h*.37,h*(.47+.57*random()),h*.13,ink);
      }
    }
    if(!night) {
      [[.176,.365,11],[.206,.316,8],[.225,.36,6],[.143,.329,6],[.241,.30,4]].forEach(([u,v,r])=>{
        c.save(); c.translate(u*W,v*water); c.rotate(-.18);
        c.strokeStyle='#223f5cb0'; c.lineWidth=unit*1.85; c.lineCap='round';
        c.beginPath(); c.moveTo(-r,-r*.34); c.quadraticCurveTo(-r*.4,-r*.45,0,r*.16);
        c.quadraticCurveTo(r*.39,-r*.53,r,-r*.59); c.stroke(); c.restore();
      });
    }
    c.fillStyle=gradient([[0,'#07173300'],[.44,'#0b204100'],[.72,'#0a1e3b34'],[.93,'#02132866'],[1,shade('#081e32','#051325')]]);
    c.fillRect(0,0,W,H);
  }
`;

export const landscapeWorkerScript = String.raw`
${lakePainter}
self.onmessage = ({data: {dark, narrow, ratio}}) => {
  try {
    const canvas = new OffscreenCanvas(1, 1);
    const pending = landscape(canvas, dark, narrow, ratio);
    while (!pending.next().done) { /* 专用线程无需按帧让出主线程 */ }
    const bitmap = canvas.transferToImageBitmap();
    self.postMessage(bitmap, [bitmap]);
  } catch {
    self.postMessage(null);
  }
};
`;

// 在服务器拼入单页，按当前视口准备昼夜两张背景。
export const landscapeScript = String.raw`
const lakeScene = (() => {
  ${lakePainter}
  const stage = document.getElementById('lake-scene');
  let lastRatio, resizeTimer, lensFrame, ready, drawing;
  let wallpaper, mode, appliedId, initialized;

  // 同一尺寸的两张画面顺序绘制。取消、超时或出错都要唤醒正在等位图的任务。
  function createPainter() {
    if (typeof landscapeWorkerUrl !== 'string' || typeof Worker !== 'function' ||
        typeof OffscreenCanvas !== 'function') return;
    let worker, pending;
    try { worker = new Worker(landscapeWorkerUrl); }
    catch { return; }
    function stop() {
      worker?.terminate();
      worker = null;
      pending?.(null);
      pending = null;
    }
    worker.onerror = worker.onmessageerror = stop;
    worker.onmessage = ({data}) => {
      if (pending) pending(data);
      else data?.close();
    };

    async function draw(canvas, params) {
      if (!worker) return false;
      const timer = setTimeout(stop, 10000);
      let bitmap;
      try {
        bitmap = await new Promise(resolve => {
          pending = resolve;
          worker.postMessage(params);
        });
        if (!bitmap) {
          stop();
          return false;
        }
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext('2d', {willReadFrequently:true}).drawImage(bitmap, 0, 0);
        return true;
      } catch {
        stop();
        return false;
      } finally {
        pending = null;
        clearTimeout(timer);
        bitmap?.close();
      }
    }
    return {draw, stop};
  }

  // 沿圆角矩形的边缘向内采样背景，中央交给系统模糊层，文字和图标不经过折射。
  function refract(land, surfaces) {
    const bg=land.getBoundingClientRect();
    if (!bg.width || !bg.height) return;
    const fx=land.width/bg.width, fy=land.height/bg.height;
    const src=land.getContext('2d');
    surfaces.forEach(el=>{
      const r=el.getBoundingClientRect();
      if (!r.width || r.top < 0 || r.bottom > bg.bottom) return;
      let lens=el.querySelector('.glass-lens');
      if(!lens) {
        lens=document.createElement('canvas'); lens.className='glass-lens';
        lens.setAttribute('aria-hidden','true'); el.prepend(lens);
      }
      lens.classList.toggle('wallpaper', land.classList.contains('wallpaper'));
      const scale=1.6, w=lens.width=Math.round(r.width*scale), h=lens.height=Math.round(r.height*scale);
      const radius=Math.min(w/2,h/2,parseFloat(getComputedStyle(el).borderTopLeftRadius)*h/el.offsetHeight);
      const rim=Math.min(9,radius/scale);
      const ctx=lens.getContext('2d'), image=ctx.createImageData(w,h), data=image.data;
      const ox=Math.round((r.x-bg.x)*fx), oy=Math.round((r.y-bg.y)*fy);
      const base=src.getImageData(ox,oy,Math.ceil(r.width*fx),Math.ceil(r.height*fy));
      for(let y=0; y<h; y++) for(let x=0; x<w; x++) {
        const dx=x-clamp(x,radius,w-radius), dy=y-clamp(y,radius,h-radius);
        const distance=Math.hypot(dx,dy), edge=(radius-distance)/scale;
        if(!distance || edge<.5 || edge>rim) continue;
        const p=edge/rim, q=1-(1-p)**2;
        const bend=(1-q)*18, nx=dx/distance, ny=dy/distance;
        const a=clamp(Math.floor((x/scale-nx*bend)*fx),0,base.width-1);
        const b=clamp(Math.floor((y/scale-ny*bend)*fy),0,base.height-1);
        const k=(y*w+x)*4, t=(b*base.width+a)*4;
        const spec=Math.max(0,(-nx*.66-ny*.75)*(p>.27?-1:1))**3;
        for(let i=0;i<3;i++) data[k+i]=base.data[t+i]+spec*100+(edge<1.5?52:0);
        data[k+3]=205*(1-q);
      }
      ctx.putImageData(image,0,0);
    });
  }

  // 折射只在玻璃的位置发生变化时更新。滚动时使用 CSS 玻璃，不逐帧读取画布。
  function refreshGlass() {
    cancelAnimationFrame(lensFrame);
    lensFrame = requestAnimationFrame(() => {
      if (window.scrollY > 0) return;
      const current = currentCanvas();
      if (current) refract(current, document.querySelectorAll('.glass'));
    });
  }

  function currentCanvas() {
    return stage.querySelector(wallpaper ? 'canvas.wallpaper' : document.documentElement.classList.contains('dark') ? '.night' : '.day');
  }

  function savePreview(canvas = currentCanvas()) {
    // 新尺寸或新排版尚在绘制时，不能给上一张画布写入新的缓存签名。
    if (!drawing?.waiting) saveWallpaperPreview(appliedId, mode, canvas);
  }

  function themeChanged() {
    const canvas = currentCanvas();
    // 减少动效时可以立即切换昼夜，目标画布可能仍在准备中。
    stage.classList.toggle('scene-fallback', !canvas);
    savePreview(canvas);
    refreshGlass();
  }

  // 按视口的 CSS 像素定位。只为可见区域分配画布，搜索框折射也采样这张画布。
  function place(image) {
    const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
    const iw = image.naturalWidth || image.width, ih = image.naturalHeight || image.height;
    const scale = Math.min(window.devicePixelRatio || 1, 2560 / Math.max(w,h), Math.sqrt(4000000 / (w*h)));
    const output = document.createElement('canvas');
    output.width = Math.max(1, Math.round(w*scale));
    output.height = Math.max(1, Math.round(h*scale));
    const ctx = output.getContext('2d');
    ctx.scale(output.width/w, output.height/h);
    ctx.fillStyle = '#0a1c35';
    ctx.fillRect(0,0,w,h);
    if (mode === 'tile') {
      ctx.fillStyle = ctx.createPattern(image, 'repeat');
      ctx.fillRect(0,0,w,h);
    } else {
      const fit = mode === 'center' ? 1 : (mode === 'fit' ? Math.min : Math.max)(w/iw,h/ih);
      const width = mode === 'stretch' ? w : iw*fit, height = mode === 'stretch' ? h : ih*fit;
      ctx.drawImage(image, (w-width)/2, (h-height)/2, width, height);
    }
    return output;
  }

  function showLake(canvas) {
    if (mode === 'fill') return canvas;
    const output = place(canvas);
    output.className = canvas.className;
    return output;
  }

  function setWallpaper(image, nextMode, id) {
    appliedId = id;
    // 点击「应用」时画面通常已经预览过，只需更新下次刷新使用的缓存。
    if (wallpaper === image && mode === nextMode) return savePreview();
    wallpaper = image;
    mode = nextMode;
    drawing?.painter?.stop();
    lastRatio = ready = drawing = undefined;
    if (initialized) paint();
  }

  async function prepareLakes(job, narrow, ratio) {
    const night = document.documentElement.classList.contains('dark');
    for (const dark of [night, !night]) {
      // 帧回调中的微任务仍先于浏览器绘制。把首段移到下一任务，先展示书签和预览。
      await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
      if (job !== drawing) return ready;
      const canvas = document.createElement('canvas');
      canvas.className = dark ? 'night' : 'day';
      if (!job.painter || !await job.painter.draw(canvas, {dark, narrow, ratio})) {
        const pending = landscape(canvas, dark, narrow, ratio);
        while (job === drawing) {
          const deadline = performance.now() + 6;
          let step;
          do {
            step = pending.next();
          } while (!step.done && !step.value && performance.now() < deadline);
          if (step.done) break;
          if (window.scheduler?.yield) await window.scheduler.yield();
          else await new Promise(resolve => setTimeout(resolve, 0));
        }
      }
      if (job !== drawing) return ready; // 改换壁纸或尺寸后只等待最新任务。

      const output = showLake(canvas);
      if (job.waiting) {
        job.waiting = false;
        stage.replaceChildren(output);
        themeChanged();
      } else {
        // 夜景固定在上层，切换时只改变透明度。
        if (dark) stage.append(output);
        else stage.prepend(output);
        if (document.documentElement.classList.contains('dark') === dark) themeChanged();
      }
    }
  }

  function paint() {
    if (!mode) return; // 等待读取个人设置，避免先绘制两张用不到的湖景。
    if (wallpaper) {
      const output = place(wallpaper);
      output.className = 'wallpaper';
      stage.replaceChildren(output);
      return themeChanged();
    }
    const ratio = stage.clientWidth / Math.max(1,stage.clientHeight);
    const narrow = ratio < .96;
    if (mode === 'fill' && lastRatio && narrow === (lastRatio < .96) && Math.abs(ratio - lastRatio) <= ratio * .09) {
      return refreshGlass();
    }
    lastRatio = ratio;
    drawing?.painter?.stop();
    const job = drawing = {waiting: true, painter: createPainter()};
    ready = prepareLakes(job, narrow, ratio).catch(() => {
      if (job !== drawing || !job.waiting) return;
      stage.replaceChildren();
      stage.classList.add('scene-fallback');
    }).finally(() => job.painter?.stop());
  }

  function init() {
    initialized = true;
    paint();
    new ResizeObserver(entries => {
      const {width, height} = entries[0].contentRect;
      if (width === lastWidth && height === lastHeight) return;
      lastWidth = width;
      lastHeight = height;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(paint, 160);
    }).observe(stage);
    window.addEventListener('pagehide', event => {
      if (event.persisted) return;
      clearTimeout(resizeTimer);
      drawing?.painter?.stop();
      drawing = ready = undefined;
    });
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY > 0;
      if (scrolled === document.body.classList.contains('page-scrolled')) return;
      document.body.classList.toggle('page-scrolled',scrolled);
      if (!scrolled) refreshGlass();
    }, {passive:true});
  }
  let lastWidth = stage.clientWidth, lastHeight = stage.clientHeight;
  return {init, refreshGlass, themeChanged, setWallpaper, currentCanvas, get ready() { return ready; }};
})();
`;
