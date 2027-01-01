// 首页使用独立的玻璃表面，菜单和弹窗继续使用站点主题变量。
export const navigationStyles = String.raw`
:root {
  --category-bg:#fff;
  --glass-blur: 14px;
  --glass-tint: 24%;
  --bookmark-radius: 21px;
  --search-radius: 30px;
  --nav-tools-top: max(12px,env(safe-area-inset-top));
  --nav-tools-right: max(12px,env(safe-area-inset-right));
  --glide: cubic-bezier(.2,.75,.25,1);
  --nav-edge: inset 0 0 0 1px #ffffff53, inset 0 1.5px 1px #ffffff70,
              inset 0 -1px 2px #d9e5ff33, inset 0 0 13px #ebf6ff18,
              0 6px 22px #07183721, 0 2px 5px #0718370e;
}
html {background-color:#23405f}
html.dark {--category-bg:var(--el-bg-color, #141414)}
body {background:transparent; isolation:isolate}
#lake-scene {
  position:fixed; inset:0; pointer-events:none; z-index:-2;
  background:transparent;
}
/* 仅在画布绘制失败时显示备用湖景，刷新时保持透明。 */
#lake-scene.scene-fallback {
  background:linear-gradient(#365e92,#9899ae 32%,#e2a379 47%,#335375 54%,#091f3c);
}
.dark #lake-scene.scene-fallback {background:linear-gradient(#071536,#293c65 36%,#786c88 47%,#182e50 54%,#051325)}
#lake-scene > img, #lake-scene canvas {position:absolute; inset:0; width:100%; height:100%}
html:not(.dark) #lake-scene .night, .dark #lake-scene .day:only-child {opacity:0}
/* 图片壁纸、预览和玻璃折射共用亮度，保留原图供亮色模式使用。 */
.dark .wallpaper {filter:brightness(.65)}
/* 圆形过渡直接截取目标亮度，没有页面过渡时让壁纸自身渐变。 */
html:not(.theme-transition) #lake-scene > .wallpaper {transition:filter .4s ease}
#lake-scene::after {
  content:""; position:absolute; inset:0;
  background:transparent;
  transition:background-color .28s;
}
.page-scrolled #lake-scene::after, .edit-mode #lake-scene::after {background-color:rgb(0 0 0 / 42%)}
.glass, .bookmark {
  /* 保留默认浓度及以下的配色，24% 到 68% 之间逐渐转为炭黑并减弱壁纸偏色。 */
  --glass-depth:clamp(0%, (var(--glass-tint) - 24%) * 100 / 44, 100%);
  --glass-filter:blur(var(--glass-blur)) saturate(calc(132% - var(--glass-depth)));
  --glass-alpha:var(--glass-tint);
  position:relative; isolation:isolate; color:#fff;
  -webkit-backdrop-filter:var(--glass-filter);
  backdrop-filter:var(--glass-filter);
  background-color:color-mix(in srgb,
    rgb(var(--glass-rgb) / var(--glass-alpha)), rgb(8 8 8 / var(--glass-alpha)) var(--glass-depth));
}
@supports not (color:color-mix(in srgb, black, white)) {
  .glass, .bookmark {background-color:rgb(8 8 8 / var(--glass-alpha))}
}
.glass {
  --glass-rgb:18 46 76;
  border-radius:80px; box-shadow:var(--nav-edge);
  background-image:linear-gradient(125deg,#ffffff29,#ffffff08 58%,#ffffff1c);
}
.glass-lens, .glass::after, .bookmark::after {
  content:""; position:absolute; inset:0; width:100%; height:100%; z-index:-1;
  pointer-events:none; border-radius:inherit; transition:opacity .25s;
}
.glass-lens {opacity:.7}
.page-scrolled .glass-lens {opacity:0}
.glass::after, .bookmark::after {
  background:radial-gradient(155px 80px at var(--mx,50%) var(--my,0%), #ffffff36,transparent);
  opacity:0;
}
.nav-brand, .nav-search, #search-engine-btn {display:flex;align-items:center}
.nav-brand {gap:10px; font-size:19px; letter-spacing:.1em; font-weight:600; white-space:nowrap}
.nav-brand img {flex:none; width:36px; height:36px; filter:drop-shadow(0 2px 5px #11295040)}
#clear-search-button, #search-button {
  display:grid; place-items:center; width:40px; height:40px; flex:none;
  border-radius:50%; color:white; transition:background .18s, transform .2s;
}
#search-button svg, #clear-search-button svg {
  width:20px; height:20px; fill:none; stroke:currentColor; stroke-width:1.8;
  stroke-linecap:round; stroke-linejoin:round;
}
.nav-rule {height:17px; width:1px; background:#ffffff4d; margin:0 3px; flex:none}
#search-engine-menu {
  color:var(--foreground); box-shadow:0 16px 48px #0619344a,inset 0 1px 1px #ffffff45;
  overflow-y:auto; border-radius:18px;
}
#search-engine-menu {min-width:118px; max-height:min(250px,45dvh)}
.nav-hero {position:relative; z-index:40; color:white; text-align:center; padding-top:15px; padding-inline:15px}
#nav-tools {position:absolute; top:var(--nav-tools-top); right:var(--nav-tools-right); z-index:1; display:flex}
#nav-tools > button {
  display:flex; align-items:center; justify-content:center; width:44px; height:44px; margin:0; padding:0;
  font-size:22px; color:white; background:none; border:0; border-radius:50%; box-shadow:none;
  -webkit-tap-highlight-color:transparent;
}
#nav-tools > button:hover {background-color:#ffffff20}
html:not(.dark) #color-mode-toggle .sun, .dark #color-mode-toggle .moon {display:none}
/* 只裁剪上层的浅色页面。切到深色时旧画面收拢，切回浅色时新画面展开。 */
html.theme-updating, html.theme-updating :not(.wallpaper) {transition:none!important}
html.theme-transition::view-transition-old(root),
html.theme-transition::view-transition-new(root) {
  animation:none; mix-blend-mode:normal; z-index:1;
}
html.theme-transition:not(.dark)::view-transition-new(root),
html.theme-transition.dark::view-transition-old(root) {
  animation:nav-theme-circle .5s ease-in both; will-change:clip-path; z-index:9999;
}
html.theme-transition.dark::view-transition-old(root) {animation-direction:reverse}
@keyframes nav-theme-circle {
  from {clip-path:circle(0% at var(--theme-center))}
  to {clip-path:circle(var(--theme-radius) at var(--theme-center))}
}
.nav-clock {
  display:block; font:300 clamp(70px, min(8.8vw,12.6vh),124px)/1.07 "Segoe UI Variable Display","Segoe UI","Helvetica Neue",sans-serif;
  letter-spacing:-.045em; font-variant-numeric:tabular-nums; text-shadow:0 2px 18px #15264645,0 1px 3px #20376320;
}
.nav-date {margin-top:8px; font-size:14px; font-weight:500; letter-spacing:.14em; text-shadow:0 1px 6px #142846b3}
.nav-description, .nav-weather {margin:8px auto 0; max-width:620px; font-size:14px; overflow-wrap:anywhere; text-shadow:0 1px 6px #142846b3}
.nav-search[hidden] {display:none}
.nav-search {
  width:min(100%,620px); height:60px; margin:clamp(24px,4vh,42px) auto 0;
  border-radius:var(--search-radius);
  padding:0 10px 0 15px; text-align:left;
  transition:transform .34s var(--glide), box-shadow .3s;
}
.nav-search:focus-within {
  --glass-rgb:16 39 67;
  transform:scale(1.025);
  box-shadow:inset 0 0 0 1.5px #ffffffce, inset 0 1px 7px #ffffff3d, 0 9px 26px #172a5033, 0 0 0 4px #e9f6ff29;
}
#search-engine-btn {height:40px; gap:7px; padding:0 10px; border-radius:60px; font-size:14px}
#current-engine-icon:empty {display:none}
#search-input {
  flex:1; width:0; min-width:0; height:100%; background:none; border:none; padding:0 12px;
  color:white; font-size:16px; letter-spacing:.025em; text-shadow:0 1px 5px #1227475e;
}
#search-input:focus {outline:none}
#search-input::placeholder {color:#ffffffed}
.nav-search kbd {
  display:grid; place-items:center; flex:none; width:24px; height:24px; font:14px "Segoe UI",sans-serif;
  background:#ffffff15; border:1px solid #ffffff55; border-radius:7px; margin-right:6px;
}
#clear-search-button.hidden, .nav-search:focus-within kbd, #search-input:not(:placeholder-shown) ~ kbd {display:none}
#search-button svg {width:22px; height:22px}
#clear-search-button svg {width:17px; height:17px}
.nav-hero button:focus-visible,
.bookmark:focus-visible {outline:2px solid white; outline-offset:2px}
main.nav-main {margin:clamp(44px,7vh,84px) 8px 0; padding-bottom:80px}
/* 桌面端为侧栏预留宽度，收起时保留图标列。 */
body.transition-colors {
  --drawer-width:200px;
  --drawer-duration:.26s;
  padding-left:var(--drawer-width);
  transition:padding-left var(--drawer-duration) var(--glide),background-color .3s,color .3s;
}
html:not(.sidebar-drawer) body.sidebar-collapsed {--drawer-width:64px}
.category-drawer-panel {
  --category-ink:#1e293b;
  --category-active:color-mix(in srgb,var(--primary) 60%,#000);
  color:var(--category-ink); background:var(--category-bg); z-index:30;
  position:fixed; top:0; left:0; bottom:0; width:var(--drawer-width);
  display:flex; flex-direction:column; border-radius:0; overflow:hidden;
  box-shadow:1px 0 16px #0619321a; transition:width var(--drawer-duration) var(--glide);
}
.dark .category-drawer-panel {
  --category-ink:#f1f5f9;
  --category-active:color-mix(in srgb,var(--primary) 65%,#fff);
}
.sidebar-auto-hide body {padding-left:0}
/* 左边缘只保留透明感应区。展开时先覆盖面板宽度，避免鼠标移得比动画快。 */
.sidebar-auto-hide:not(.sidebar-drawer) #nav-ui::before {
  content:""; position:fixed; inset:0 auto 0 0; width:6px; z-index:60;
}
.sidebar-auto-hide:not(.sidebar-drawer) #nav-ui:hover::before {width:var(--drawer-width)}
.sidebar-auto-hide:not(.sidebar-drawer) .category-drawer-panel {
  z-index:61; transform:translateX(calc(-100% - 32px));
  transition-property:width,transform;
}
/* 设置菜单挂在 body 下，鼠标移入菜单时仍需保持侧栏展开。 */
.sidebar-auto-hide:not(.sidebar-drawer) #nav-ui:hover .category-drawer-panel,
.sidebar-auto-hide:not(.sidebar-drawer) .category-drawer-panel:is(.settings-open, :has(:focus-visible)) {transform:none}
.category-brand-row {
  display:flex; align-items:center; justify-content:space-between; gap:8px;
  flex:none; height:68px; padding:0 8px 0 8px;
}
.category-footer {
  display:flex; align-items:center; justify-content:space-between; flex:none; padding:6px 12px 7px;
  border-top:1px solid color-mix(in srgb,var(--category-ink) 11%,transparent);
}
.category-drawer-panel.compact .category-footer {flex-direction:column}
#sections-container [hidden], #nav-message[hidden] {display:none}
#nav-message {
  width:fit-content; max-width:100%; margin:0 auto 24px; padding:12px 22px; border-radius:28px;
  color:white; text-align:center; font-size:14px; line-height:1.7; background:#0e24456b;
}
#links-error:not([hidden]) {
  position:sticky; top:64px; z-index:10; display:flex; flex-wrap:wrap; align-items:center; gap:12px;
  width:fit-content; max-width:100%; margin:0 auto 24px; padding:10px 12px 10px 18px;
  background:#12243cef; color:white; font-size:14px; line-height:1.6; border-radius:18px;
  box-shadow:var(--nav-edge);
}
#links-error-text {flex:1 1 260px}
#links-error button {
  flex:none; min-height:38px; padding:0 16px; border-radius:12px;
  color:#12243c; background:#fff; font-weight:600;
}
#links-error button:focus-visible {outline:2px solid white; outline-offset:3px}
#retry-links:disabled {opacity:.75; cursor:wait}
#sections-container {display:grid; gap:34px}
.section {min-width:0; scroll-margin-top:84px}
/* 仅浏览时估算屏外分类高度。编辑时需按实际高度定位，避免滚动途中分类标题移位。 */
body:not(.edit-mode) .section {content-visibility:auto; contain-intrinsic-size:auto 320px}
.section-heading {display:flex; gap:12px; flex-wrap:wrap; align-items:center; margin-bottom:14px}
.section-heading h2 {
  color:white; font-size:17px; font-weight:600; display:flex; align-items:center; gap:9px;
  overflow-wrap:anywhere; text-shadow:0 1px 6px #071a37a6;
}
.section-heading h2 span {flex:none}
.single-group .section-heading {display:none}
.card-container {
  padding-top: 6px;
  --auto-columns:4;
  display:grid; grid-template-columns:repeat(var(--nav-columns,var(--auto-columns)),minmax(0,1fr)); gap:14px;
}
.bookmark {
  --glass-rgb:6 24 47;
  display:flex; align-items:center; padding:16px 18px; gap:14px; min-width:0; min-height:82px;
  border-radius:var(--bookmark-radius); text-align:left;
  background-image:linear-gradient(118deg,#ffffff26,#ffffff12 90%);
  box-shadow:inset 0 0 0 1px #ffffff35, inset 0 1px .5px #ffffff4a, inset 0 -1px .5px #f3ffff10, 0 5px 16px #03152926;
  transition:transform .24s var(--glide),box-shadow .24s,scale .16s;
  -webkit-tap-highlight-color:transparent;
}
.bookmark-icon {
  position:relative; display:grid; place-items:center; flex:none; width:42px; height:42px; padding:6px;
  border-radius:12px; color:#23405d; background:#fffffff7; box-shadow:0 3px 9px #071f3a22;
}
.bookmark-image {width:100%; height:100%; min-height:0; min-width:0; object-fit:contain; border-radius:6px; transition:opacity .22s}
.bookmark-meta {min-width:0; display:grid; flex:1; gap:3px}
.card-title, .card-tip {white-space:nowrap; overflow:hidden; text-overflow:ellipsis; text-shadow:0 1px 5px #0d1e3559}
.card-title {font-size:15px; font-weight:600}
.card-tip {font-size:12px; color:#e8f2ff; line-height:1.5}
.bookmark[data-is-private="true"] .bookmark-icon {outline:2px solid #fbbf24}
.bookmark-meta .card-status-tag.visible {width:fit-content; max-width:100%; background:var(--card)}
.app-layout .card-container {row-gap:24px}
.app-layout .bookmark {
  flex-direction:column; padding:4px 0; gap:10px; text-align:center; background:none;
  box-shadow:none; backdrop-filter:none; -webkit-backdrop-filter:none;
}
.app-layout .bookmark::after, .app-layout .card-tip {display:none}
.app-layout .bookmark-icon {width:60px; height:60px; border-radius:17px; padding:9px}
.app-layout .bookmark-meta {width:100%; justify-items:center}
.app-layout .card-title {font-size:14px; font-weight:500; max-width:100%; text-shadow:0 1px 5px #06152db3}
.edit-mode .nav-clock,.edit-mode .nav-date {display:none}
.edit-mode .nav-hero {padding-top:calc(var(--nav-tools-top) + 44px)}
.edit-mode .nav-search {margin-top:8px}
.edit-mode .nav-main {margin-top:30px}
.edit-mode .section {--section-offset:116px; scroll-margin-top:var(--section-offset)}
/* 末尾的短分类也能滚到工具栏下方，扣除主区域已有的底部留白。 */
.edit-mode .section:last-child {min-height:calc(100dvh - var(--section-offset) - 80px)}
#bookmark-batch {display:none}
.edit-mode #bookmark-batch {
  position:sticky; top:10px; z-index:26; display:flex; align-items:center; justify-content:center;
  gap:6px; width:fit-content; max-width:100%; margin:0 auto 22px; padding:6px 8px;
  color:white; background:#102743e8; backdrop-filter:blur(16px); box-shadow:var(--nav-edge);
  font-size:14px; border-radius:18px;
}
#bookmark-batch label, #bookmark-batch button {
  flex:none; display:flex; align-items:center; justify-content:center; gap:7px; min-height:36px; padding:0 12px; border-radius:12px; cursor:pointer;
}
#bookmark-count {min-width:0; font-variant-numeric:tabular-nums; color:#dceaff; padding:0 6px; text-align:center; text-wrap:balance}
#batch-menu-toggle {background:#ffffff1a}
#batch-menu-toggle:enabled:hover, #batch-menu-toggle[aria-expanded="true"] {background:#ffffff2b}
#batch-menu-toggle[aria-expanded="true"] svg {transform:rotate(180deg)}
#batch-menu-toggle:focus-visible {outline:2px solid white; outline-offset:2px}
#batch-menu {
  min-width:136px; padding:5px; border:1px solid var(--border); border-radius:14px;
  background:var(--card); color:var(--foreground); font-size:14px; box-shadow:0 10px 32px #06193442;
}
#batch-menu button {
  display:flex; align-items:center; gap:10px; width:100%; min-height:38px; padding:0 12px; border-radius:9px;
}
#batch-menu svg {width:17px; height:17px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round}
#batch-menu-toggle:disabled, #batch-menu button:disabled {opacity:.5; cursor:default}
#batch-menu button:enabled:hover, #batch-menu button:focus-visible {background:var(--menu-hover)}
#batch-menu button:focus-visible {outline:2px solid var(--ring); outline-offset:-2px}
#batch-menu hr {margin:4px 8px; border-color:var(--border)}
#delete-bookmarks {color:#c73243}
.dark #delete-bookmarks {color:#ff8994}
#bookmark-batch input, .section-select, .bookmark-select {
  flex:none; width:19px; height:19px; accent-color:#047857; cursor:pointer;
}
.bookmark-select {position:absolute; right:10px; bottom:10px; z-index:1}
.app-layout .bookmark-select {top:0; left:0; right:auto; bottom:auto; box-shadow:0 0 0 2px #152943a8; border-radius:3px}
.edit-mode .bookmark:has(.bookmark-select:checked) {
  outline:2px solid #80f5d0; outline-offset:1px; background-color:#07594ea6;
}
.edit-mode .bookmark:has(.bookmark-select:focus-visible) {outline:2px solid white; outline-offset:2px}
.edit-mode .bookmark {--glass-rgb:14 37 71; --glass-alpha:max(52%,var(--glass-tint)); padding-right:36px}
.edit-mode.app-layout .bookmark {background-color:transparent; padding-right:0}
.bookmark-actions {position:absolute; top:6px; right:5px; z-index:10}
.app-layout .bookmark-actions {top:-4px; right:0}
.edit-mode .bookmark-icon, .edit-mode .bookmark-meta {cursor:pointer}
.bookmark-menu {
  display:grid; place-items:center; width:30px; height:30px; border-radius:12px;
  background:#152943c9; color:#fff; box-shadow:inset 0 0 0 1px #ffffff3b;
}
.app-layout .bookmark-menu {width:26px; height:26px; border-radius:50%}
.bookmark-action-menu {
  position:fixed; z-index:70; max-width:calc(100% - 16px); max-height:calc(100% - 16px);
  overflow:auto; overscroll-behavior:contain;
}
.add-card-placeholder, #add-category-container button {
  color:white; border-color:#ffffff7d; background:#0b234954; border-radius:var(--bookmark-radius);
}
.add-card-placeholder {min-height:82px}
.app-layout .add-card-placeholder {min-height:60px; width:60px; height:60px; margin:4px auto; border-radius:17px}
#add-category-container button {padding:12px 0}
#loading-mask {background:transparent; color:white}
#loading-mask p {color:white}
#floating-page-tools {
  position:fixed; right:max(2rem,env(safe-area-inset-right)); bottom:max(2rem,env(safe-area-inset-bottom));
  z-index:50; display:flex; flex-direction:column; align-items:flex-end; gap:10px;
}
#floating-page-tools > button {
  display:grid; place-items:center; width:48px; height:48px; padding:0;
  color:white; background:none; border:0; box-shadow:none; border-radius:50%;
  -webkit-tap-highlight-color:transparent;
}
#floating-page-tools > button svg {width:24px; height:24px}
#floating-page-tools > button:focus-visible {outline:2px solid white; outline-offset:3px}
#floating-page-tools #back-to-top-btn.hidden {display:none}
#fullscreen-btn {position:relative}
#floating-page-tools #fullscreen-btn[aria-pressed="true"] {background:#ffffff18}
#fullscreen-btn[aria-pressed="true"] [data-fullscreen-enter],
#fullscreen-btn[aria-pressed="false"] [data-fullscreen-exit] {display:none}
#fullscreen-btn::after {
  content:attr(aria-label); position:absolute; bottom:calc(100% + 8px); left:50%; transform:translateX(-50%);
  padding:5px 8px; white-space:nowrap; font-size:13px; line-height:20px;
  color:var(--foreground); background:var(--card); border-radius:var(--radius-lg); box-shadow:0 3px 12px #07183733;
  pointer-events:none; opacity:0; transition:opacity .12s;
}
#fullscreen-btn:is(:focus-visible, :active, .show-tip)::after {opacity:1}
html.nav-fullscreen-fallback {position:fixed; inset:0; overflow:auto}
html.nav-fullscreen-fallback body {min-height:100%; overflow:auto}
@media (hover:hover) {
  #fullscreen-btn:hover::after {opacity:1}
  #search-button:hover,#search-engine-btn:hover,
  #clear-search-button:hover {background-color:#ffffff22}
  .glass:hover::after, .bookmark:hover::after {opacity:.85}
  body:not(.edit-mode) .bookmark:hover {transform:translateY(-3px)}
  body:not(.edit-mode):not(.app-layout) .bookmark:hover {
    box-shadow:inset 0 0 0 1px #ffffff72,inset 0 1px 1px #ffffff76,0 10px 26px #04172f50;
  }
}
.nav-search button:active, .category-button:active,
body:not(.edit-mode) .bookmark:active {scale:.965; transition-duration:95ms}
@media (min-width:1260px) {
  .card-container {--auto-columns:6}
  .single-group .card-container:not(:has(> :nth-child(9))) {--auto-columns:4}
}
@media (width > 700px) {
  /* 桌面每列最多 90px，间隔 10px。窄窗口放不下 50px 宽的图标时再换行。 */
  .app-layout main.nav-main {
    --app-grid-width:calc(var(--nav-columns,12) * 100px - 10px);
    width:min(100% - 16px, var(--app-grid-width)); margin-inline:auto;
  }
  /* 少列时给分类标题和编辑按钮留足空间，图标仍按所选列数排列。 */
  .app-layout.edit-mode main.nav-main {min-width:390px}
  .app-layout.edit-mode .card-container {max-width:var(--app-grid-width); margin-inline:auto}
  .app-layout .card-container {
    --app-track:clamp(50px,(100% + 10px) / var(--nav-columns,1) - 10px,90px);
    grid-template-columns:repeat(auto-fill,var(--app-track));
    justify-content:center; gap:14px 10px;
  }
  .app-layout .single-group .card-container {grid-template-columns:repeat(auto-fit,var(--app-track))}
  .app-layout .bookmark-icon, .app-layout .add-card-placeholder {
    width:min(60px,100%); height:auto; min-height:0; aspect-ratio:1;
  }
  .app-layout .bookmark {gap:6px}
}
@media (max-width:960px) {
  /* 窄屏下将用户指定的列数限制在当前布局可用的范围内。 */
  .card-container {--auto-columns:3; gap:12px; grid-template-columns:repeat(min(var(--nav-columns,10),var(--auto-columns)),minmax(0,1fr))}
  .bookmark {padding:14px; gap:11px}
}
@media (max-width:768px) {
  #custom-tooltip {max-width:min(20rem,100vw - 32px); white-space:normal; overflow-wrap:anywhere}
  .bookmark-meta {overflow:hidden}
}
/* 手机与开启自动隐藏的平板共用抽屉。菜单靠左，主题和登录靠右。 */
.sidebar-drawer #nav-tools {
  position:fixed; left:max(12px,env(safe-area-inset-left)); justify-content:flex-end;
  pointer-events:none; transition:transform .2s var(--glide),opacity .16s;
}
.sidebar-drawer #nav-tools > #category-menu-toggle {order:-1; margin-right:auto}
.sidebar-drawer #nav-tools:is(:not(.is-hidden),:has(:focus-visible)) > button {pointer-events:auto}
.sidebar-drawer #nav-tools.is-hidden:not(:has(:focus-visible)) {
  transform:translateY(calc(-100% - var(--nav-tools-top)));
  opacity:0;
}
.sidebar-drawer .page-scrolled #nav-tools > button {
  background-color:rgb(0 0 0 / 45%); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px);
}
.sidebar-drawer .page-scrolled #color-mode-toggle {border-radius:22px 0 0 22px}
.sidebar-drawer .page-scrolled #login-Btn {border-radius:0 22px 22px 0}
body:has(.category-backdrop.is-open) {overflow:hidden}
.category-backdrop {
  position:fixed; inset:0; z-index:60; background:#06142a66; touch-action:none;
  opacity:0; pointer-events:none;
  transition:opacity var(--drawer-duration) var(--glide),visibility 0s var(--drawer-duration);
}
.category-backdrop.is-open {opacity:1; pointer-events:auto}
.sidebar-drawer .category-drawer-panel {
  z-index:61;
  padding-block:env(safe-area-inset-top) env(safe-area-inset-bottom);
  background-color:#fff;
  background-image:linear-gradient(var(--category-bg),var(--category-bg));
  border:0; box-shadow:none;
  -webkit-backdrop-filter:none; backdrop-filter:none;
  transform:translateX(calc(-100% - 16px));
  transition:transform var(--drawer-duration) var(--glide),visibility 0s var(--drawer-duration);
}
.dark.sidebar-drawer .category-drawer-panel {background-color:#0f1a2b}
.sidebar-drawer :is(.category-brand-row, .category-footer,
  .category-dock .el-menu, .category-dock .el-menu-item,
  .category-dock .el-sub-menu__title, .category-dock .el-sub-menu .el-menu-item,
  .category-dock .el-sub-menu__title .el-button, #menu-add) {
  border:0; box-shadow:none;
}
.sidebar-drawer .category-drawer-panel.is-open {transform:none}
/* 展开时立即允许聚焦，收起时等面板和遮罩退场后再隐藏。 */
.category-backdrop, .sidebar-drawer .category-drawer-panel {visibility:hidden}
.category-backdrop.is-open, .sidebar-drawer .category-drawer-panel.is-open {
  visibility:visible; transition-delay:0s;
}
.sidebar-drawer .category-brand-row {padding-left:12px}
.sidebar-drawer .category-footer {justify-content:flex-end}
.sidebar-drawer .category-dock {overscroll-behavior:contain}
@media (width < 768px) {
  body.transition-colors {--drawer-width:50vw; padding-left:0; transition-property:background-color,color}
  .nav-brand {min-width:0; margin-right:auto; gap:7px; font-size:16px}
  .nav-brand img {width:31px; height:31px}
  .nav-brand span {overflow:hidden; text-overflow:ellipsis}
}
@media (max-width:700px) {
  .edit-mode #bookmark-batch {top:max(62px,env(safe-area-inset-top) + 50px); gap:2px; font-size:13px}
  #bookmark-batch label, #bookmark-batch button {padding:0 7px; min-height:40px}
  #batch-menu button {min-height:44px}
  .edit-mode .section {--section-offset:128px}
  #search-button, #clear-search-button {width:44px; height:44px}
  .nav-clock {font-size:min(clamp(64px,10vh,78px),(100vw - 128px) / 3.5)}
  .nav-date {font-size:13px}
  .nav-search {margin-top:26px; height:54px; padding:0 6px}
  #search-engine-btn {padding:0 8px; height:44px; gap:4px}
  .nav-search kbd {display:none}
  #search-input {padding:0 6px; font-size:16px}
  body main.nav-main, .edit-mode main.nav-main {margin-top:20px}
  .card-container {--auto-columns:2; gap:10px}
  .app-layout .card-container {--auto-columns:4}
  .bookmark {padding:11px; gap:9px; min-height:68px}
  .bookmark-icon {width:35px; height:35px; border-radius:10px; padding:5px}
  .card-title {font-size:14px}
  .card-tip {font-size:11px}
  .app-layout .bookmark-icon {width:50px; height:50px; border-radius:15px; padding:7px}
  .app-layout .card-title {font-size:13px}
  .edit-mode:not(.app-layout) .card-container {grid-template-columns:1fr}
  .edit-mode .section-heading h2 {width:100%}
  .section-heading > div {margin-left:0}
  #floating-page-tools {bottom:max(18px,env(safe-area-inset-bottom)); right:max(16px,env(safe-area-inset-right)); gap:8px}
}
@media (max-width:380px) {
  #bookmark-batch label, #bookmark-batch button {padding:0 4px}
  #bookmark-count {padding:0 2px}
  .nav-brand {letter-spacing:.04em}
  #current-engine-icon {display:none}
  .bookmark {padding:9px; gap:7px}
  .bookmark-icon {width:31px; height:31px}
  .card-title {font-size:13px}
}
@media (max-width:510px) {
  /* 窄屏时让时钟避开两侧按钮。 */
  .nav-hero {padding-top:calc(var(--nav-tools-top) + 60px)}
  #current-engine-icon {display:none}
}
@media (max-width:400px) {
  #search-button, #clear-search-button {width:36px}
  #search-engine-btn {padding:0 4px}
}
@media (max-height:580px) {
  .nav-clock {font-size:54px}
  .nav-search {margin-top:16px; height:50px}
  main.nav-main {margin-top:32px}
  #search-engine-menu {max-height:32dvh}
}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))) {
  .nav-search.glass, body:not(.app-layout) .bookmark {
    --glass-rgb:17 43 72; --glass-alpha:calc(70% + var(--glass-tint) * .3); background-image:none;
  }
}
html.motion-reduced {scroll-behavior:auto}
.motion-reduced body, .motion-reduced body *, .motion-reduced body *::before,
.motion-reduced body *::after {transition:none!important}
.motion-reduced .dropdown-enter {animation:none}
.motion-reduced .nav-search:focus-within, .motion-reduced body:not(.edit-mode) .bookmark:hover {transform:none}
.motion-reduced body:not(.edit-mode) .bookmark:active,
.motion-reduced .nav-search button:active,.motion-reduced .category-button:active {scale:1}
.motion-reduced .glass:hover::after, .motion-reduced .bookmark:hover::after {opacity:0}
`;
