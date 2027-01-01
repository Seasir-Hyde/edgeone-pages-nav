import { navigationStyles } from './nav-styles.js';
import { landscapeScript } from './nav-landscape.js';
import { initialLayoutScript, initialHeroScript, initialWallpaperScript, navigationScript } from './nav-interactions.js';
import { defaultMenus, publicMenus, sanitizeMenus, UNGROUPED_CATEGORY_ICON } from './nav-menus.js';
import { sanitizeCategories, validateCategories, validateImport } from './nav-config.js';
import { uiAssets } from './nav-ui.generated.js';
import { isLocalMakersDev } from './nav-runtime.js';

const browserAssets = new Map([uiAssets.js, uiAssets.css, ...(uiAssets.chunks ?? [])]
    .map(asset => [asset.url, asset.content]));

const HTML_CONTENT = `
<!DOCTYPE html>
<html lang="zh-CN" class="scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script>${initialLayoutScript}</script>
    <title>Hyed导航</title>
    <meta name="description" content="EdgeOne上的轻量化导航页面">
    <link rel="icon" type="image/svg+xml" href="${uiAssets.logo}">
    <script defer src="${uiAssets.js.url}"></script>
    <!-- BEGIN TAILWIND CSS（勿手动编辑） -->
    <style id="tailwind-css">
*,:after,:before{--tw-border-spacing-x:0;--tw-border-spacing-y:0;--tw-translate-x:0;--tw-translate-y:0;--tw-rotate:0;--tw-skew-x:0;--tw-skew-y:0;--tw-scale-x:1;--tw-scale-y:1;--tw-pan-x: ;--tw-pan-y: ;--tw-pinch-zoom: ;--tw-scroll-snap-strictness:proximity;--tw-gradient-from-position: ;--tw-gradient-via-position: ;--tw-gradient-to-position: ;--tw-ordinal: ;--tw-slashed-zero: ;--tw-numeric-figure: ;--tw-numeric-spacing: ;--tw-numeric-fraction: ;--tw-ring-inset: ;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-color:rgba(59,130,246,.5);--tw-ring-offset-shadow:0 0 #0000;--tw-ring-shadow:0 0 #0000;--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;--tw-blur: ;--tw-brightness: ;--tw-contrast: ;--tw-grayscale: ;--tw-hue-rotate: ;--tw-invert: ;--tw-saturate: ;--tw-sepia: ;--tw-drop-shadow: ;--tw-backdrop-blur: ;--tw-backdrop-brightness: ;--tw-backdrop-contrast: ;--tw-backdrop-grayscale: ;--tw-backdrop-hue-rotate: ;--tw-backdrop-invert: ;--tw-backdrop-opacity: ;--tw-backdrop-saturate: ;--tw-backdrop-sepia: ;--tw-contain-size: ;--tw-contain-layout: ;--tw-contain-paint: ;--tw-contain-style: }::backdrop{--tw-border-spacing-x:0;--tw-border-spacing-y:0;--tw-translate-x:0;--tw-translate-y:0;--tw-rotate:0;--tw-skew-x:0;--tw-skew-y:0;--tw-scale-x:1;--tw-scale-y:1;--tw-pan-x: ;--tw-pan-y: ;--tw-pinch-zoom: ;--tw-scroll-snap-strictness:proximity;--tw-gradient-from-position: ;--tw-gradient-via-position: ;--tw-gradient-to-position: ;--tw-ordinal: ;--tw-slashed-zero: ;--tw-numeric-figure: ;--tw-numeric-spacing: ;--tw-numeric-fraction: ;--tw-ring-inset: ;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-color:rgba(59,130,246,.5);--tw-ring-offset-shadow:0 0 #0000;--tw-ring-shadow:0 0 #0000;--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;--tw-blur: ;--tw-brightness: ;--tw-contrast: ;--tw-grayscale: ;--tw-hue-rotate: ;--tw-invert: ;--tw-saturate: ;--tw-sepia: ;--tw-drop-shadow: ;--tw-backdrop-blur: ;--tw-backdrop-brightness: ;--tw-backdrop-contrast: ;--tw-backdrop-grayscale: ;--tw-backdrop-hue-rotate: ;--tw-backdrop-invert: ;--tw-backdrop-opacity: ;--tw-backdrop-saturate: ;--tw-backdrop-sepia: ;--tw-contain-size: ;--tw-contain-layout: ;--tw-contain-paint: ;--tw-contain-style: }/*! tailwindcss v3.4.17 | MIT License | https://tailwindcss.com*/*,:after,:before{box-sizing:border-box;border:0 solid #e5e7eb}:after,:before{--tw-content:""}:host,html{line-height:1.5;-webkit-text-size-adjust:100%;-moz-tab-size:4;-o-tab-size:4;tab-size:4;font-family:var(--font-sans);font-feature-settings:normal;font-variation-settings:normal;-webkit-tap-highlight-color:transparent}body{margin:0;line-height:inherit}hr{height:0;color:inherit;border-top-width:1px}abbr:where([title]){-webkit-text-decoration:underline dotted;text-decoration:underline dotted}h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}a{color:inherit;text-decoration:inherit}b,strong{font-weight:bolder}code,kbd,pre,samp{font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,Liberation Mono,Courier New,monospace;font-feature-settings:normal;font-variation-settings:normal;font-size:1em}small{font-size:80%}sub,sup{font-size:75%;line-height:0;position:relative;vertical-align:baseline}sub{bottom:-.25em}sup{top:-.5em}table{text-indent:0;border-color:inherit;border-collapse:collapse}button,input,optgroup,select,textarea{font-family:inherit;font-feature-settings:inherit;font-variation-settings:inherit;font-size:100%;font-weight:inherit;line-height:inherit;letter-spacing:inherit;color:inherit;margin:0;padding:0}button,select{text-transform:none}button,input:where([type=button]),input:where([type=reset]),input:where([type=submit]){-webkit-appearance:button;background-color:transparent;background-image:none}:-moz-focusring{outline:auto}:-moz-ui-invalid{box-shadow:none}progress{vertical-align:baseline}::-webkit-inner-spin-button,::-webkit-outer-spin-button{height:auto}[type=search]{-webkit-appearance:textfield;outline-offset:-2px}::-webkit-search-decoration{-webkit-appearance:none}::-webkit-file-upload-button{-webkit-appearance:button;font:inherit}summary{display:list-item}blockquote,dd,dl,figure,h1,h2,h3,h4,h5,h6,hr,p,pre{margin:0}fieldset{margin:0}fieldset,legend{padding:0}menu,ol,ul{list-style:none;margin:0;padding:0}dialog{padding:0}textarea{resize:vertical}input::-moz-placeholder,textarea::-moz-placeholder{opacity:1;color:#9ca3af}input::placeholder,textarea::placeholder{opacity:1;color:#9ca3af}[role=button],button{cursor:pointer}:disabled{cursor:default}audio,canvas,embed,iframe,img,object,svg,video{display:block;vertical-align:middle}img,video{max-width:100%;height:auto}[hidden]:where(:not([hidden=until-found])){display:none}.\\!container{width:100%!important}.container{width:100%}@media (min-width:640px){.\\!container{max-width:640px!important}.container{max-width:640px}}@media (min-width:768px){.\\!container{max-width:768px!important}.container{max-width:768px}}@media (min-width:1024px){.\\!container{max-width:1024px!important}.container{max-width:1024px}}@media (min-width:1280px){.\\!container{max-width:1280px!important}.container{max-width:1280px}}@media (min-width:1536px){.\\!container{max-width:1536px!important}.container{max-width:1536px}}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0}.pointer-events-none{pointer-events:none}.visible{visibility:visible}.fixed{position:fixed}.absolute{position:absolute}.relative{position:relative}.inset-0{inset:0}.bottom-8{bottom:2rem}.bottom-\\[-10\\%\\]{bottom:-10%}.left-0{left:0}.left-\\[-10\\%\\]{left:-10%}.right-0{right:0}.right-1{right:.25rem}.right-1\\.5{right:.375rem}.right-2{right:.5rem}.right-8{right:2rem}.right-\\[-10\\%\\]{right:-10%}.right-\\[-4px\\]{right:-4px}.top-0{top:0}.top-1{top:.25rem}.top-1\\/2{top:50%}.top-2{top:.5rem}.top-6{top:1.5rem}.top-\\[-4px\\]{top:-4px}.top-\\[-5\\%\\]{top:-5%}.top-full{top:100%}.isolate{isolation:isolate}.-z-10{z-index:-10}.z-10{z-index:10}.z-20{z-index:20}.z-30{z-index:30}.z-50{z-index:50}.z-\\[110\\]{z-index:110}.z-\\[60\\]{z-index:60}.z-\\[65\\]{z-index:65}.z-\\[70\\]{z-index:70}.z-\\[80\\]{z-index:80}.z-\\[90\\]{z-index:90}.z-\\[95\\]{z-index:95}.mx-0{margin-left:0;margin-right:0}.mx-0\\.5{margin-left:.125rem;margin-right:.125rem}.mx-1{margin-left:.25rem;margin-right:.25rem}.mx-auto{margin-left:auto;margin-right:auto}.my-1{margin-top:.25rem}.mb-1,.my-1{margin-bottom:.25rem}.mb-1\\.5{margin-bottom:.375rem}.mb-2{margin-bottom:.5rem}.mb-2\\.5{margin-bottom:.625rem}.mb-3{margin-bottom:.75rem}.mb-4{margin-bottom:1rem}.mb-5{margin-bottom:1.25rem}.mb-6{margin-bottom:1.5rem}.mb-8{margin-bottom:2rem}.ml-auto{margin-left:auto}.mr-1{margin-right:.25rem}.mt-1{margin-top:.25rem}.mt-12{margin-top:3rem}.mt-2{margin-top:.5rem}.mt-4{margin-top:1rem}.mt-8{margin-top:2rem}.line-clamp-2{overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}.block{display:block}.inline-block{display:inline-block}.inline{display:inline}.flex{display:flex}.inline-flex{display:inline-flex}.table{display:table}.\\!grid{display:grid!important}.grid{display:grid}.hidden{display:none}.h-10{height:2.5rem}.h-12{height:3rem}.h-14{height:3.5rem}.h-16{height:4rem}.h-3{height:.75rem}.h-3\\.5{height:.875rem}.h-4{height:1rem}.h-5{height:1.25rem}.h-6{height:1.5rem}.h-7{height:1.75rem}.h-8{height:2rem}.h-9{height:2.25rem}.h-\\[500px\\]{height:500px}.h-\\[800px\\]{height:800px}.h-\\[92vh\\]{height:92vh}.h-full{height:100%}.h-px{height:1px}.max-h-48{max-height:12rem}.max-h-\\[760px\\]{max-height:760px}.min-h-0{min-height:0}.min-h-\\[1\\.25rem\\]{min-height:1.25rem}.min-h-\\[100px\\]{min-height:100px}.min-h-screen{min-height:100vh}.w-1{width:.25rem}.w-1\\.5{width:.375rem}.w-10{width:2.5rem}.w-12{width:3rem}.w-14{width:3.5rem}.w-16{width:4rem}.w-24{width:6rem}.w-28{width:7rem}.w-3{width:.75rem}.w-3\\.5{width:.875rem}.w-4{width:1rem}.w-5{width:1.25rem}.w-6{width:1.5rem}.w-60{width:15rem}.w-7{width:1.75rem}.w-8{width:2rem}.w-9{width:2.25rem}.w-\\[120\\%\\]{width:120%}.w-\\[500px\\]{width:500px}.w-\\[800px\\]{width:800px}.w-auto{width:auto}.w-full{width:100%}.w-px{width:1px}.min-w-0{min-width:0}.min-w-\\[130px\\]{min-width:130px}.max-w-2xl{max-width:42rem}.max-w-7xl{max-width:80rem}.max-w-full{max-width:100%}.max-w-md{max-width:28rem}.max-w-sm{max-width:24rem}.max-w-xs{max-width:20rem}.flex-1{flex:1 1 0%}.flex-shrink-0,.shrink-0{flex-shrink:0}.basis-full{flex-basis:100%}.origin-top-right{transform-origin:top right}.-translate-y-0{--tw-translate-y:-0px}.-translate-y-0,.-translate-y-1{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.-translate-y-1{--tw-translate-y:-0.25rem}.-translate-y-1\\/2{--tw-translate-y:-50%}.-translate-y-1\\/2,.translate-x-1{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.translate-x-1{--tw-translate-x:0.25rem}.translate-x-1\\/2{--tw-translate-x:50%}.rotate-45,.translate-x-1\\/2{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.rotate-45{--tw-rotate:45deg}.transform{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}@keyframes pulse{50%{opacity:.5}}.animate-pulse{animation:pulse 2s cubic-bezier(.4,0,.6,1) infinite}@keyframes spin{to{transform:rotate(1turn)}}.animate-spin{animation:spin 1s linear infinite}.cursor-move{cursor:move}.cursor-pointer{cursor:pointer}.select-none{-webkit-user-select:none;-moz-user-select:none;user-select:none}.resize-y{resize:vertical}.resize{resize:both}.grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.flex-col{flex-direction:column}.flex-wrap{flex-wrap:wrap}.content-start{align-content:flex-start}.items-center{align-items:center}.justify-start{justify-content:flex-start}.justify-end{justify-content:flex-end}.justify-center{justify-content:center}.justify-between{justify-content:space-between}.gap-1{gap:.25rem}.gap-1\\.5{gap:.375rem}.gap-2{gap:.5rem}.gap-3{gap:.75rem}.gap-4{gap:1rem}.gap-x-2{-moz-column-gap:.5rem;column-gap:.5rem}.gap-x-3{-moz-column-gap:.75rem;column-gap:.75rem}.gap-y-2{row-gap:.5rem}.gap-y-6{row-gap:1.5rem}.space-y-1>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.25rem*(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.25rem*var(--tw-space-y-reverse))}.space-y-10>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(2.5rem*(1 - var(--tw-space-y-reverse)));margin-bottom:calc(2.5rem*var(--tw-space-y-reverse))}.space-y-4>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(1rem*(1 - var(--tw-space-y-reverse)));margin-bottom:calc(1rem*var(--tw-space-y-reverse))}.overflow-hidden{overflow:hidden}.overflow-x-auto{overflow-x:auto}.overflow-y-auto{overflow-y:auto}.scroll-smooth{scroll-behavior:smooth}.truncate{overflow:hidden;text-overflow:ellipsis}.truncate,.whitespace-nowrap{white-space:nowrap}.whitespace-pre-wrap{white-space:pre-wrap}.rounded-2xl{border-radius:1rem}.rounded-\\[1\\.2rem\\]{border-radius:1.2rem}.rounded-\\[var\\(--radius-2xl\\)\\]{border-radius:var(--radius-2xl)}.rounded-\\[var\\(--radius-lg\\)\\]{border-radius:var(--radius-lg)}.rounded-\\[var\\(--radius-xl\\)\\]{border-radius:var(--radius-xl)}.rounded-full{border-radius:9999px}.rounded-lg{border-radius:.5rem}.rounded-sm{border-radius:.125rem}.rounded-xl{border-radius:.75rem}.rounded-l-\\[var\\(--radius-xl\\)\\]{border-top-left-radius:var(--radius-xl);border-bottom-left-radius:var(--radius-xl)}.rounded-r-\\[var\\(--radius-xl\\)\\]{border-top-right-radius:var(--radius-xl);border-bottom-right-radius:var(--radius-xl)}.rounded-tr-\\[var\\(--radius-2xl\\)\\]{border-top-right-radius:var(--radius-2xl)}.border{border-width:1px}.border-2{border-width:2px}.border-b{border-bottom-width:1px}.border-l{border-left-width:1px}.border-dashed{border-style:dashed}.border-none{border-style:none}.\\!border-amber-200{--tw-border-opacity:1!important;border-color:rgb(253 230 138/var(--tw-border-opacity,1))!important}.\\!border-amber-700{--tw-border-opacity:1!important;border-color:rgb(180 83 9/var(--tw-border-opacity,1))!important}.border-\\[color-mix\\(in_oklab\\2c var\\(--border\\)_40\\%\\2c transparent\\)\\]{border-color:color-mix(in oklab,var(--border) 40%,transparent)}.border-\\[color-mix\\(in_oklab\\2c var\\(--border\\)_50\\%\\2c transparent\\)\\]{border-color:color-mix(in oklab,var(--border) 50%,transparent)}.border-\\[color-mix\\(in_oklab\\2c var\\(--border\\)_60\\%\\2c transparent\\)\\]{border-color:color-mix(in oklab,var(--border) 60%,transparent)}.border-\\[color-mix\\(in_oklab\\2c var\\(--muted\\)\\2c var\\(--border\\)\\)\\]{border-color:color-mix(in oklab,var(--muted),var(--border))}.border-accent{border-color:var(--primary)}.border-line{border-color:var(--border)}.border-line-input{border-color:var(--input)}.border-transparent{border-color:transparent}.\\!bg-red-500{--tw-bg-opacity:1!important;background-color:rgb(239 68 68/var(--tw-bg-opacity,1))!important}.\\!bg-red-500\\/10{background-color:rgba(239,68,68,.1)!important}.bg-\\[color-mix\\(in_oklab\\2c color-mix\\(in_oklab\\2c var\\(--primary\\)_45\\%\\2c var\\(--background\\)\\)_30\\%\\2c transparent\\)\\]{background-color:color-mix(in oklab,color-mix(in oklab,var(--primary) 45%,var(--background)) 30%,transparent)}.bg-\\[color-mix\\(in_oklab\\2c var\\(--background\\)_80\\%\\2c transparent\\)\\]{background-color:color-mix(in oklab,var(--background) 80%,transparent)}.bg-\\[color-mix\\(in_oklab\\2c var\\(--card\\)_45\\%\\2c transparent\\)\\]{background-color:color-mix(in oklab,var(--card) 45%,transparent)}.bg-\\[color-mix\\(in_oklab\\2c var\\(--card\\)_85\\%\\2c transparent\\)\\]{background-color:color-mix(in oklab,var(--card) 85%,transparent)}.bg-\\[color-mix\\(in_oklab\\2c var\\(--card\\)_90\\%\\2c transparent\\)\\]{background-color:color-mix(in oklab,var(--card) 90%,transparent)}.bg-\\[color-mix\\(in_oklab\\2c var\\(--card\\)_90\\%\\2c var\\(--background\\)\\)\\]{background-color:color-mix(in oklab,var(--card) 90%,var(--background))}.bg-\\[color-mix\\(in_oklab\\2c var\\(--foreground\\)_35\\%\\2c var\\(--card\\)\\)\\]{background-color:color-mix(in oklab,var(--foreground) 35%,var(--card))}.bg-\\[color-mix\\(in_oklab\\2c var\\(--muted\\)_70\\%\\2c transparent\\)\\]{background-color:color-mix(in oklab,var(--muted) 70%,transparent)}.bg-accent{background-color:var(--primary)}.bg-amber-400{--tw-bg-opacity:1;background-color:rgb(251 191 36/var(--tw-bg-opacity,1))}.bg-amber-900{--tw-bg-opacity:1;background-color:rgb(120 53 15/var(--tw-bg-opacity,1))}.bg-base{background-color:var(--background)}.bg-black{--tw-bg-opacity:1;background-color:rgb(0 0 0/var(--tw-bg-opacity,1))}.bg-black\\/50{background-color:rgba(0,0,0,.5)}.bg-black\\/60{background-color:rgba(0,0,0,.6)}.bg-black\\/70{background-color:rgba(0,0,0,.7)}.bg-blue-300{--tw-bg-opacity:1;background-color:rgb(147 197 253/var(--tw-bg-opacity,1))}.bg-blue-300\\/30{background-color:rgba(147,197,253,.3)}.bg-blue-900{--tw-bg-opacity:1;background-color:rgb(30 58 138/var(--tw-bg-opacity,1))}.bg-card{background-color:var(--card)}.bg-line{background-color:var(--border)}.bg-line-input{background-color:var(--input)}.bg-muted{background-color:var(--muted)}.bg-purple-600{--tw-bg-opacity:1;background-color:rgb(147 51 234/var(--tw-bg-opacity,1))}.bg-red-900{--tw-bg-opacity:1;background-color:rgb(127 29 29/var(--tw-bg-opacity,1))}.bg-secondary{background-color:var(--secondary)}.bg-slate-900{--tw-bg-opacity:1;background-color:rgb(15 23 42/var(--tw-bg-opacity,1))}.bg-slate-900\\/50{background-color:rgba(15,23,42,.5)}.bg-soft{background-color:var(--accent)}.bg-transparent{background-color:transparent}.bg-gradient-to-br{background-image:linear-gradient(to bottom right,var(--tw-gradient-stops))}.bg-gradient-to-tr{background-image:linear-gradient(to top right,var(--tw-gradient-stops))}.from-\\[var\\(--background\\)\\]{--tw-gradient-from:var(--background) var(--tw-gradient-from-position);--tw-gradient-to:hsla(0,0%,100%,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to)}.from-accent{--tw-gradient-from:var(--primary) var(--tw-gradient-from-position);--tw-gradient-to:hsla(0,0%,100%,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to)}.to-\\[var\\(--secondary\\)\\]{--tw-gradient-to:var(--secondary) var(--tw-gradient-to-position)}.to-teal-600{--tw-gradient-to:#0d9488 var(--tw-gradient-to-position)}.object-contain{-o-object-fit:contain;object-fit:contain}.p-1{padding:.25rem}.p-1\\.5{padding:.375rem}.p-2{padding:.5rem}.p-4{padding:1rem}.p-5{padding:1.25rem}.p-6{padding:1.5rem}.p-8{padding:2rem}.px-1{padding-left:.25rem;padding-right:.25rem}.px-1\\.5{padding-left:.375rem;padding-right:.375rem}.px-2{padding-left:.5rem;padding-right:.5rem}.px-2\\.5{padding-left:.625rem;padding-right:.625rem}.px-3{padding-left:.75rem;padding-right:.75rem}.px-4{padding-left:1rem;padding-right:1rem}.px-5{padding-left:1.25rem;padding-right:1.25rem}.py-0{padding-top:0;padding-bottom:0}.py-0\\.5{padding-top:.125rem;padding-bottom:.125rem}.py-1{padding-top:.25rem;padding-bottom:.25rem}.py-1\\.5{padding-top:.375rem;padding-bottom:.375rem}.py-2{padding-top:.5rem;padding-bottom:.5rem}.py-2\\.5{padding-top:.625rem;padding-bottom:.625rem}.py-3{padding-top:.75rem;padding-bottom:.75rem}.py-3\\.5{padding-top:.875rem;padding-bottom:.875rem}.py-4{padding-top:1rem;padding-bottom:1rem}.pb-2{padding-bottom:.5rem}.pb-20{padding-bottom:5rem}.pb-4{padding-bottom:1rem}.pl-3{padding-left:.75rem}.pl-4{padding-left:1rem}.pr-2{padding-right:.5rem}.pr-\\[72px\\]{padding-right:72px}.pt-2{padding-top:.5rem}.pt-3{padding-top:.75rem}.pt-36{padding-top:9rem}.text-left{text-align:left}.text-center{text-align:center}.font-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,Liberation Mono,Courier New,monospace}.font-sans{font-family:var(--font-sans)}.text-\\[10px\\]{font-size:10px}.text-base{font-size:1rem;line-height:1.5rem}.text-lg{font-size:1.125rem;line-height:1.75rem}.text-sm{font-size:.875rem;line-height:1.25rem}.text-xl{font-size:1.25rem;line-height:1.75rem}.text-xs{font-size:.75rem;line-height:1rem}.font-bold{font-weight:700}.font-medium{font-weight:500}.font-normal{font-weight:400}.font-semibold{font-weight:600}.uppercase{text-transform:uppercase}.leading-relaxed{line-height:1.625}.tracking-wide{letter-spacing:.025em}.tracking-wider{letter-spacing:.05em}.tracking-widest{letter-spacing:.1em}.\\!text-red-600{--tw-text-opacity:1!important;color:rgb(220 38 38/var(--tw-text-opacity,1))!important}.text-accent{color:var(--primary)}.text-accent-foreground{color:var(--primary-foreground)}.text-amber-600{--tw-text-opacity:1;color:rgb(217 119 6/var(--tw-text-opacity,1))}.text-base{color:var(--background)}.text-base-foreground{color:var(--foreground)}.text-black{--tw-text-opacity:1;color:rgb(0 0 0/var(--tw-text-opacity,1))}.text-muted-foreground{color:var(--muted-foreground)}.text-red-500{--tw-text-opacity:1;color:rgb(239 68 68/var(--tw-text-opacity,1))}.text-white{--tw-text-opacity:1;color:rgb(255 255 255/var(--tw-text-opacity,1))}.opacity-0{opacity:0}.opacity-100{opacity:1}.opacity-60{opacity:.6}.opacity-70{opacity:.7}.shadow-2xl{--tw-shadow:0 25px 50px -12px rgba(0,0,0,.25);--tw-shadow-colored:0 25px 50px -12px var(--tw-shadow-color)}.shadow-2xl,.shadow-glass{box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)}.shadow-glass{--tw-shadow:0 4px 30px rgba(0,0,0,.1);--tw-shadow-colored:0 4px 30px var(--tw-shadow-color)}.shadow-inner{--tw-shadow:inset 0 2px 4px 0 rgba(0,0,0,.05);--tw-shadow-colored:inset 0 2px 4px 0 var(--tw-shadow-color)}.shadow-inner,.shadow-lg{box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)}.shadow-lg{--tw-shadow:0 10px 15px -3px rgba(0,0,0,.1),0 4px 6px -4px rgba(0,0,0,.1);--tw-shadow-colored:0 10px 15px -3px var(--tw-shadow-color),0 4px 6px -4px var(--tw-shadow-color)}.shadow-md{--tw-shadow:0 4px 6px -1px rgba(0,0,0,.1),0 2px 4px -2px rgba(0,0,0,.1);--tw-shadow-colored:0 4px 6px -1px var(--tw-shadow-color),0 2px 4px -2px var(--tw-shadow-color)}.shadow-md,.shadow-sm{box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)}.shadow-sm{--tw-shadow:0 1px 2px 0 rgba(0,0,0,.05);--tw-shadow-colored:0 1px 2px 0 var(--tw-shadow-color)}.shadow-xl{--tw-shadow:0 20px 25px -5px rgba(0,0,0,.1),0 8px 10px -6px rgba(0,0,0,.1);--tw-shadow-colored:0 20px 25px -5px var(--tw-shadow-color),0 8px 10px -6px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)}.outline-none{outline:2px solid transparent;outline-offset:2px}.ring-1{--tw-ring-offset-shadow:var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);--tw-ring-shadow:var(--tw-ring-inset) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color)}.ring-1,.ring-2{box-shadow:var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow,0 0 #0000)}.ring-2{--tw-ring-offset-shadow:var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);--tw-ring-shadow:var(--tw-ring-inset) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color)}.ring-amber-400{--tw-ring-opacity:1;--tw-ring-color:rgb(251 191 36/var(--tw-ring-opacity,1))}.ring-amber-400\\/40{--tw-ring-color:rgba(251,191,36,.4)}.ring-black{--tw-ring-opacity:1;--tw-ring-color:rgb(0 0 0/var(--tw-ring-opacity,1))}.ring-black\\/5{--tw-ring-color:rgba(0,0,0,.05)}.ring-white{--tw-ring-opacity:1;--tw-ring-color:rgb(255 255 255/var(--tw-ring-opacity,1))}.blur-\\[120px\\]{--tw-blur:blur(120px)}.blur-\\[120px\\],.drop-shadow-sm{filter:var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow)}.drop-shadow-sm{--tw-drop-shadow:drop-shadow(0 1px 1px rgba(0,0,0,.05))}.filter{filter:var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow)}.backdrop-blur-md{--tw-backdrop-blur:blur(12px)}.backdrop-blur-md,.backdrop-blur-sm{-webkit-backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia)}.backdrop-blur-sm{--tw-backdrop-blur:blur(4px)}.transition{transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,-webkit-backdrop-filter;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,backdrop-filter;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,backdrop-filter,-webkit-backdrop-filter;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}.transition-\\[transform\\2c box-shadow\\2c border-color\\]{transition-property:transform,box-shadow,border-color;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}.transition-all{transition-property:all;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}.transition-colors{transition-property:color,background-color,border-color,text-decoration-color,fill,stroke;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}.transition-opacity{transition-property:opacity;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}.transition-transform{transition-property:transform;transition-timing-function:cubic-bezier(.4,0,.2,1)}.duration-150,.transition-transform{transition-duration:.15s}.duration-200{transition-duration:.2s}.duration-300{transition-duration:.3s}.ease-\\[cubic-bezier\\(0\\.25\\2c 0\\.8\\2c 0\\.25\\2c 1\\)\\]{transition-timing-function:cubic-bezier(.25,.8,.25,1)}.ease-in-out{transition-timing-function:cubic-bezier(.4,0,.2,1)}.ease-out{transition-timing-function:cubic-bezier(0,0,.2,1)}.\\[transform\\:translateZ\\(0\\)\\]{transform:translateZ(0)}.placeholder\\:text-muted-foreground::-moz-placeholder{color:var(--muted-foreground)}.placeholder\\:text-muted-foreground::placeholder{color:var(--muted-foreground)}.after\\:absolute:after{content:var(--tw-content);position:absolute}.after\\:left-\\[2px\\]:after{content:var(--tw-content);left:2px}.after\\:top-\\[2px\\]:after{content:var(--tw-content);top:2px}.after\\:h-4:after{content:var(--tw-content);height:1rem}.after\\:w-4:after{content:var(--tw-content);width:1rem}.after\\:rounded-full:after{content:var(--tw-content);border-radius:9999px}.after\\:border:after{content:var(--tw-content);border-width:1px}.after\\:border-\\[color-mix\\(in_oklab\\2c var\\(--muted-foreground\\)_40\\%\\2c var\\(--card\\)\\)\\]:after{content:var(--tw-content);border-color:color-mix(in oklab,var(--muted-foreground) 40%,var(--card))}.after\\:bg-white:after{content:var(--tw-content);--tw-bg-opacity:1;background-color:rgb(255 255 255/var(--tw-bg-opacity,1))}.after\\:transition-all:after{content:var(--tw-content);transition-property:all;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}.after\\:content-\\[\\'\\'\\]:after{--tw-content:"";content:var(--tw-content)}.focus-within\\:-translate-y-0\\.5:focus-within{--tw-translate-y:-0.125rem;transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.focus-within\\:shadow-lg:focus-within{--tw-shadow:0 10px 15px -3px rgba(0,0,0,.1),0 4px 6px -4px rgba(0,0,0,.1);--tw-shadow-colored:0 10px 15px -3px var(--tw-shadow-color),0 4px 6px -4px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)}.focus-within\\:ring-2:focus-within{--tw-ring-offset-shadow:var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);--tw-ring-shadow:var(--tw-ring-inset) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color);box-shadow:var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow,0 0 #0000)}.focus-within\\:ring-\\[color-mix\\(in_oklab\\2c var\\(--ring\\)_50\\%\\2c transparent\\)\\]:focus-within{--tw-ring-color:color-mix(in oklab,var(--ring) 50%,transparent)}.hover\\:z-10:hover{z-index:10}.hover\\:-translate-y-0\\.5:hover{--tw-translate-y:-0.125rem}.hover\\:-translate-y-0\\.5:hover,.hover\\:-translate-y-1:hover{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.hover\\:-translate-y-1:hover{--tw-translate-y:-0.25rem}.hover\\:-translate-y-1\\.5:hover{--tw-translate-y:-0.375rem}.hover\\:-translate-y-1\\.5:hover,.hover\\:translate-y-\\[-1px\\]:hover{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.hover\\:translate-y-\\[-1px\\]:hover{--tw-translate-y:-1px}.hover\\:translate-y-\\[-2px\\]:hover{--tw-translate-y:-2px}.hover\\:scale-105:hover,.hover\\:translate-y-\\[-2px\\]:hover{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.hover\\:scale-105:hover{--tw-scale-x:1.05;--tw-scale-y:1.05}.hover\\:scale-110:hover{--tw-scale-x:1.1;--tw-scale-y:1.1;transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.hover\\:border-\\[color-mix\\(in_oklab\\2c var\\(--primary\\)_50\\%\\2c transparent\\)\\]:hover{border-color:color-mix(in oklab,var(--primary) 50%,transparent)}.hover\\:border-accent:hover{border-color:var(--primary)}.hover\\:border-line:hover{border-color:var(--border)}.hover\\:bg-\\[color-mix\\(in_oklab\\2c var\\(--accent\\)_50\\%\\2c transparent\\)\\]:hover{background-color:color-mix(in oklab,var(--accent) 50%,transparent)}.hover\\:bg-\\[color-mix\\(in_oklab\\2c var\\(--card\\)_75\\%\\2c transparent\\)\\]:hover{background-color:color-mix(in oklab,var(--card) 75%,transparent)}.hover\\:bg-\\[color-mix\\(in_oklab\\2c var\\(--muted\\)_80\\%\\2c transparent\\)\\]:hover{background-color:color-mix(in oklab,var(--muted) 80%,transparent)}.hover\\:bg-\\[var\\(--menu-hover\\)\\]:hover{background-color:var(--menu-hover)}.hover\\:bg-accent:hover{background-color:var(--primary)}.hover\\:bg-amber-100:hover{--tw-bg-opacity:1;background-color:rgb(254 243 199/var(--tw-bg-opacity,1))}.hover\\:bg-blue-100:hover{--tw-bg-opacity:1;background-color:rgb(219 234 254/var(--tw-bg-opacity,1))}.hover\\:bg-muted:hover{background-color:var(--muted)}.hover\\:bg-red-100:hover{--tw-bg-opacity:1;background-color:rgb(254 226 226/var(--tw-bg-opacity,1))}.hover\\:bg-red-50:hover{--tw-bg-opacity:1;background-color:rgb(254 242 242/var(--tw-bg-opacity,1))}.hover\\:bg-secondary:hover{background-color:var(--secondary)}.hover\\:bg-soft:hover{background-color:var(--accent)}.hover\\:text-accent:hover{color:var(--primary)}.hover\\:text-accent-foreground:hover{color:var(--primary-foreground)}.hover\\:text-amber-600:hover{--tw-text-opacity:1;color:rgb(217 119 6/var(--tw-text-opacity,1))}.hover\\:text-blue-600:hover{--tw-text-opacity:1;color:rgb(37 99 235/var(--tw-text-opacity,1))}.hover\\:text-green-600:hover{--tw-text-opacity:1;color:rgb(22 163 74/var(--tw-text-opacity,1))}.hover\\:text-muted-foreground:hover{color:var(--muted-foreground)}.hover\\:text-red-500:hover{--tw-text-opacity:1;color:rgb(239 68 68/var(--tw-text-opacity,1))}.hover\\:text-red-600:hover{--tw-text-opacity:1;color:rgb(220 38 38/var(--tw-text-opacity,1))}.hover\\:underline:hover{text-decoration-line:underline}.hover\\:shadow-\\[0_8px_20px_-6px_rgba\\(0\\2c 0\\2c 0\\2c 0\\.1\\)\\]:hover{--tw-shadow:0 8px 20px -6px rgba(0,0,0,.1);--tw-shadow-colored:0 8px 20px -6px var(--tw-shadow-color)}.hover\\:shadow-\\[0_8px_20px_-6px_rgba\\(0\\2c 0\\2c 0\\2c 0\\.1\\)\\]:hover,.hover\\:shadow-lg:hover{box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)}.hover\\:shadow-lg:hover{--tw-shadow:0 10px 15px -3px rgba(0,0,0,.1),0 4px 6px -4px rgba(0,0,0,.1);--tw-shadow-colored:0 10px 15px -3px var(--tw-shadow-color),0 4px 6px -4px var(--tw-shadow-color)}.hover\\:shadow-md:hover{--tw-shadow:0 4px 6px -1px rgba(0,0,0,.1),0 2px 4px -2px rgba(0,0,0,.1);--tw-shadow-colored:0 4px 6px -1px var(--tw-shadow-color),0 2px 4px -2px var(--tw-shadow-color)}.hover\\:shadow-md:hover,.hover\\:shadow-sm:hover{box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)}.hover\\:shadow-sm:hover{--tw-shadow:0 1px 2px 0 rgba(0,0,0,.05);--tw-shadow-colored:0 1px 2px 0 var(--tw-shadow-color)}.focus\\:border-accent:focus{border-color:var(--primary)}.focus\\:border-transparent:focus{border-color:transparent}.focus\\:ring-0:focus{--tw-ring-offset-shadow:var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);--tw-ring-shadow:var(--tw-ring-inset) 0 0 0 calc(var(--tw-ring-offset-width)) var(--tw-ring-color)}.focus\\:ring-0:focus,.focus\\:ring-2:focus{box-shadow:var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow,0 0 #0000)}.focus\\:ring-2:focus{--tw-ring-offset-shadow:var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);--tw-ring-shadow:var(--tw-ring-inset) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color)}.focus\\:ring-\\[color-mix\\(in_oklab\\2c var\\(--ring\\)_50\\%\\2c transparent\\)\\]:focus{--tw-ring-color:color-mix(in oklab,var(--ring) 50%,transparent)}.focus\\:ring-ring:focus{--tw-ring-color:var(--ring)}.active\\:scale-95:active{--tw-scale-x:.95;--tw-scale-y:.95}.active\\:scale-95:active,.group:hover .group-hover\\:rotate-3{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.group:hover .group-hover\\:rotate-3{--tw-rotate:3deg}.group:hover .group-hover\\:scale-105{--tw-scale-x:1.05;--tw-scale-y:1.05}.group:hover .group-hover\\:scale-105,.group:hover .group-hover\\:scale-110{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.group:hover .group-hover\\:scale-110{--tw-scale-x:1.1;--tw-scale-y:1.1}.group:hover .group-hover\\:bg-soft{background-color:var(--accent)}.group:hover .group-hover\\:text-accent{color:var(--primary)}.group:hover .group-hover\\:text-muted-foreground{color:var(--muted-foreground)}.group:active .group-active\\:scale-95{--tw-scale-x:.95;--tw-scale-y:.95;transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.peer:checked~.peer-checked\\:border-accent{border-color:var(--primary)}.peer:checked~.peer-checked\\:bg-accent{background-color:var(--primary)}.peer:checked~.peer-checked\\:after\\:translate-x-full:after{content:var(--tw-content);--tw-translate-x:100%;transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.peer:checked~.peer-checked\\:after\\:border-white:after{content:var(--tw-content);--tw-border-opacity:1;border-color:rgb(255 255 255/var(--tw-border-opacity,1))}.peer:focus~.peer-focus\\:outline-none{outline:2px solid transparent;outline-offset:2px}.dark\\:\\!border-amber-700\\/50:is(.dark *){border-color:rgba(180,83,9,.5)!important}.dark\\:border-\\[color-mix\\(in_oklab\\2c var\\(--border\\)_40\\%\\2c transparent\\)\\]:is(.dark *){border-color:color-mix(in oklab,var(--border) 40%,transparent)}.dark\\:border-\\[color-mix\\(in_oklab\\2c var\\(--border\\)_50\\%\\2c transparent\\)\\]:is(.dark *){border-color:color-mix(in oklab,var(--border) 50%,transparent)}.dark\\:border-\\[color-mix\\(in_oklab\\2c var\\(--border\\)_60\\%\\2c transparent\\)\\]:is(.dark *){border-color:color-mix(in oklab,var(--border) 60%,transparent)}.dark\\:border-\\[color-mix\\(in_oklab\\2c var\\(--muted\\)_70\\%\\2c var\\(--border\\)\\)\\]:is(.dark *){border-color:color-mix(in oklab,var(--muted) 70%,var(--border))}.dark\\:border-\\[color-mix\\(in_oklab\\2c var\\(--muted-foreground\\)_40\\%\\2c var\\(--card\\)\\)\\]:is(.dark *){border-color:color-mix(in oklab,var(--muted-foreground) 40%,var(--card))}.dark\\:border-line:is(.dark *){border-color:var(--border)}.dark\\:border-line-input:is(.dark *){border-color:var(--input)}.dark\\:border-transparent:is(.dark *){border-color:transparent}.dark\\:bg-\\[color-mix\\(in_oklab\\2c color-mix\\(in_oklab\\2c var\\(--primary\\)_25\\%\\2c var\\(--background\\)\\)_30\\%\\2c transparent\\)\\]:is(.dark *){background-color:color-mix(in oklab,color-mix(in oklab,var(--primary) 25%,var(--background)) 30%,transparent)}.dark\\:bg-\\[color-mix\\(in_oklab\\2c var\\(--background\\)_85\\%\\2c transparent\\)\\]:is(.dark *){background-color:color-mix(in oklab,var(--background) 85%,transparent)}.dark\\:bg-\\[color-mix\\(in_oklab\\2c var\\(--card\\)_60\\%\\2c transparent\\)\\]:is(.dark *){background-color:color-mix(in oklab,var(--card) 60%,transparent)}.dark\\:bg-\\[color-mix\\(in_oklab\\2c var\\(--card\\)_90\\%\\2c var\\(--background\\)\\)\\]:is(.dark *){background-color:color-mix(in oklab,var(--card) 90%,var(--background))}.dark\\:bg-\\[color-mix\\(in_oklab\\2c var\\(--muted\\)_25\\%\\2c transparent\\)\\]:is(.dark *){background-color:color-mix(in oklab,var(--muted) 25%,transparent)}.dark\\:bg-\\[color-mix\\(in_oklab\\2c var\\(--muted\\)_50\\%\\2c transparent\\)\\]:is(.dark *){background-color:color-mix(in oklab,var(--muted) 50%,transparent)}.dark\\:bg-accent:is(.dark *){background-color:var(--primary)}.dark\\:bg-amber-900\\/10:is(.dark *){background-color:rgba(120,53,15,.1)}.dark\\:bg-base:is(.dark *){background-color:var(--background)}.dark\\:bg-card:is(.dark *){background-color:var(--card)}.dark\\:bg-line-input:is(.dark *){background-color:var(--input)}.dark\\:bg-muted:is(.dark *){background-color:var(--muted)}.dark\\:bg-purple-600\\/20:is(.dark *){background-color:rgba(147,51,234,.2)}.dark\\:bg-soft:is(.dark *){background-color:var(--accent)}.dark\\:bg-transparent:is(.dark *){background-color:transparent}.dark\\:from-\\[var\\(--background\\)\\]:is(.dark *){--tw-gradient-from:var(--background) var(--tw-gradient-from-position);--tw-gradient-to:hsla(0,0%,100%,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to)}.dark\\:to-\\[var\\(--card\\)\\]:is(.dark *){--tw-gradient-to:var(--card) var(--tw-gradient-to-position)}.dark\\:\\!text-red-400:is(.dark *){--tw-text-opacity:1!important;color:rgb(248 113 113/var(--tw-text-opacity,1))!important}.dark\\:text-amber-400:is(.dark *){--tw-text-opacity:1;color:rgb(251 191 36/var(--tw-text-opacity,1))}.dark\\:text-base-foreground:is(.dark *){color:var(--foreground)}.dark\\:text-muted-foreground:is(.dark *){color:var(--muted-foreground)}.dark\\:text-white:is(.dark *){--tw-text-opacity:1;color:rgb(255 255 255/var(--tw-text-opacity,1))}.dark\\:shadow-none:is(.dark *){--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)}.dark\\:ring-white\\/10:is(.dark *){--tw-ring-color:hsla(0,0%,100%,.1)}.dark\\:hover\\:border-\\[color-mix\\(in_oklab\\2c var\\(--primary\\)_50\\%\\2c transparent\\)\\]:hover:is(.dark *){border-color:color-mix(in oklab,var(--primary) 50%,transparent)}.dark\\:hover\\:border-accent:hover:is(.dark *){border-color:var(--primary)}.dark\\:hover\\:border-line:hover:is(.dark *){border-color:var(--border)}.dark\\:hover\\:bg-\\[color-mix\\(in_oklab\\2c var\\(--muted\\)_40\\%\\2c transparent\\)\\]:hover:is(.dark *){background-color:color-mix(in oklab,var(--muted) 40%,transparent)}.dark\\:hover\\:bg-\\[color-mix\\(in_oklab\\2c var\\(--muted\\)_60\\%\\2c transparent\\)\\]:hover:is(.dark *){background-color:color-mix(in oklab,var(--muted) 60%,transparent)}.dark\\:hover\\:bg-\\[color-mix\\(in_oklab\\2c var\\(--secondary\\)_50\\%\\2c transparent\\)\\]:hover:is(.dark *){background-color:color-mix(in oklab,var(--secondary) 50%,transparent)}.dark\\:hover\\:bg-\\[var\\(--menu-hover\\)\\]:hover:is(.dark *){background-color:var(--menu-hover)}.dark\\:hover\\:bg-accent:hover:is(.dark *){background-color:var(--primary)}.dark\\:hover\\:bg-amber-900\\/30:hover:is(.dark *){background-color:rgba(120,53,15,.3)}.dark\\:hover\\:bg-blue-900\\/30:hover:is(.dark *){background-color:rgba(30,58,138,.3)}.dark\\:hover\\:bg-card:hover:is(.dark *){background-color:var(--card)}.dark\\:hover\\:bg-muted:hover:is(.dark *){background-color:var(--muted)}.dark\\:hover\\:bg-red-900\\/20:hover:is(.dark *){background-color:rgba(127,29,29,.2)}.dark\\:hover\\:bg-red-900\\/30:hover:is(.dark *){background-color:rgba(127,29,29,.3)}.dark\\:hover\\:bg-soft:hover:is(.dark *){background-color:var(--accent)}.dark\\:hover\\:text-accent:hover:is(.dark *){color:var(--primary)}.dark\\:hover\\:text-amber-400:hover:is(.dark *){--tw-text-opacity:1;color:rgb(251 191 36/var(--tw-text-opacity,1))}.dark\\:hover\\:text-base-foreground:hover:is(.dark *){color:var(--foreground)}.dark\\:hover\\:text-blue-400:hover:is(.dark *){--tw-text-opacity:1;color:rgb(96 165 250/var(--tw-text-opacity,1))}.dark\\:hover\\:text-green-400:hover:is(.dark *){--tw-text-opacity:1;color:rgb(74 222 128/var(--tw-text-opacity,1))}.dark\\:hover\\:text-red-400:hover:is(.dark *){--tw-text-opacity:1;color:rgb(248 113 113/var(--tw-text-opacity,1))}.dark\\:hover\\:shadow-\\[0_8px_20px_-6px_rgba\\(0\\2c 0\\2c 0\\2c 0\\.4\\)\\]:hover:is(.dark *){--tw-shadow:0 8px 20px -6px rgba(0,0,0,.4);--tw-shadow-colored:0 8px 20px -6px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)}.group:hover .dark\\:group-hover\\:bg-soft:is(.dark *){background-color:var(--accent)}.group:hover .dark\\:group-hover\\:text-accent:is(.dark *){color:var(--primary)}.group:hover .dark\\:group-hover\\:text-base-foreground:is(.dark *){color:var(--foreground)}@media (min-width:640px){.sm\\:block{display:block}.sm\\:h-16{height:4rem}.sm\\:w-16{width:4rem}.sm\\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.sm\\:grid-cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}.sm\\:px-6{padding-left:1.5rem;padding-right:1.5rem}.sm\\:text-sm{font-size:.875rem;line-height:1.25rem}}@media (min-width:768px){.md\\:block{display:block}.md\\:inline{display:inline}.md\\:min-w-\\[5\\.5rem\\]{min-width:5.5rem}.md\\:basis-auto{flex-basis:auto}.md\\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.md\\:grid-cols-6{grid-template-columns:repeat(6,minmax(0,1fr))}}@media (min-width:1024px){.lg\\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.lg\\:grid-cols-8{grid-template-columns:repeat(8,minmax(0,1fr))}.lg\\:px-8{padding-left:2rem;padding-right:2rem}}@media (min-width:1280px){.xl\\:grid-cols-10{grid-template-columns:repeat(10,minmax(0,1fr))}.xl\\:grid-cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}}
    </style>
    <!-- END TAILWIND CSS -->
    <style>
        /* ===== 主题 CSS 变量 ===== */
        :root {
            --background: #ffffff; --foreground: #1e293b;
            --card: #ffffff;       --card-foreground: #0f172a;
            --primary: #10b981;    --primary-foreground: #ffffff;
            --secondary: #f8fafc;  --secondary-foreground: #334155;
            --muted: #f1f5f9;      --muted-foreground: #64748b;
            --accent: #ecfdf5;     --accent-foreground: #059669;
            --accent-soft: rgba(16, 185, 129, 0.1);
            --border: #e2e8f0;     --input: #cbd5e1;
            --ring: #10b981;       --radius: 1rem;
            --menu-hover: color-mix(in srgb, var(--foreground) 8%, var(--card));
            --font-sans: 'Inter', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', system-ui, sans-serif;
            /* 圆角派生体系：默认 --radius=1rem 时与改造前的固定 rem 观感一致，主题改 --radius 后整体缩放 */
            --radius-sm: calc(var(--radius) * 0.25);
            --radius-md: calc(var(--radius) * 0.375);
            --radius-lg: calc(var(--radius) * 0.5);
            --radius-xl: calc(var(--radius) * 0.75);
            --radius-2xl: var(--radius);
        }
        .dark {
            --foreground: #f1f5f9; --card-foreground: #f8fafc;
            --primary: #34d399;    --primary-foreground: #064e3b;
            --secondary: var(--el-fill-color); --secondary-foreground: #cbd5e1;
            --muted-foreground: #94a3b8;
            --accent: var(--el-fill-color-light); --accent-foreground: #34d399;
            --accent-soft: rgba(52, 211, 153, 0.15);
            --border: var(--el-border-color-lighter); --input: var(--el-border-color);
            --ring: #34d399;
        }
        /* 换肤时也让自定义菜单和提示框与 Element Plus 浮层保持同一底色。 */
        html.dark {
            --background: var(--el-bg-color-page);
            --card: var(--el-bg-color-overlay);
            --muted: var(--el-fill-color-light);
            --menu-hover: var(--el-fill-color-light);
        }
        /* Chrome 认 scrollbar-width 时会忽略下面的 ::-webkit-scrollbar 宽度，所以只在 Firefox 启用 thin。 */
        @supports not (selector(::-webkit-scrollbar)) { html { scrollbar-width: thin; } }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        :not(.category-dock)::-webkit-scrollbar { background-color: var(--category-bg); }
        ::-webkit-scrollbar-track { background: color-mix(in srgb, var(--foreground) 10%, transparent); }
        ::-webkit-scrollbar-thumb { background: color-mix(in srgb, var(--foreground) 50%, transparent); border-radius: 2px; }
        ::-webkit-scrollbar-thumb:hover { background: color-mix(in srgb, var(--foreground) 75%, transparent); }

        ::selection {
            background: color-mix(in srgb, var(--primary) 45%, var(--background));
            color: var(--foreground);
        }
        input::selection, textarea::selection, select::selection,
        [contenteditable="true"]::selection,
        input ::selection, textarea ::selection, select ::selection,
        [contenteditable="true"] ::selection {
            background: color-mix(in srgb, var(--primary) 55%, var(--background));
            color: var(--card-foreground);
        }

        .loading-spinner-track { border: 4px solid #e2e8f0; }
        .dark .loading-spinner-track { border-color: #334155; }
        .loading-spinner-arc { border: 4px solid transparent; border-top-color: var(--primary); }
        .dark .loading-spinner-arc { border-top-color: var(--primary); }
        .icon-spinner { border: 2px solid #cbd5e1; border-top-color: var(--primary); }
        .dark .icon-spinner { border-color: #475569; border-top-color: var(--primary); }

        @media (max-width: 640px) {
            ::-webkit-scrollbar { display: none; }
            * { scrollbar-width: none; /* Firefox */ }
        }
        
        .card.dragging {
            opacity: 0.8;
            transform: scale(1.05);
            border: 2px dashed var(--primary);
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
            z-index: 50;
            position: relative;
        }

        .edit-mode .card {
            /* touch-action: none; */  
            touch-action: pan-y;
        }

        body.edit-mode .card,
        body.edit-mode .card:hover {
            transform: none !important;
            box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05) !important; 
        }
        
        html.dark body.edit-mode .card,
        html.dark body.edit-mode .card:hover {
            box-shadow: none !important;
            border-color: rgba(51, 65, 85, 0.5) !important;
        }

        .add-card-placeholder {
            pointer-events: auto !important;
            z-index: 10;
        }
        
        .card-clone-dragging {
            pointer-events: none !important; /* 关键：让触摸穿透克隆体 */
            z-index: 9999 !important;
        }
        
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

        /* 分类标签拖拽排序 */
        .category-button[draggable="true"] { cursor: grab; }
        .category-button[draggable="true"]:active { cursor: grabbing; }
        .category-button.dragging {
            opacity: 0.45;
            border-style: dashed;
            border-color: var(--accent);
        }
        .category-button.drag-over {
            border-color: var(--accent);
            box-shadow: 0 0 0 2px color-mix(in oklab, var(--accent) 45%, transparent);
        }
        
        .dropdown-enter {
            animation: dropdown-in 0.2s ease-out forwards;
        }
        @keyframes dropdown-in {
            from { opacity: 0; transform: translateY(-10px) scale(0.95); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .theme-card { cursor: pointer; box-shadow: 0 1px 2px rgba(0,0,0,0.03); }
        .theme-card:hover { box-shadow: 0 8px 24px rgba(0,0,0,0.10); }
        .theme-card-active { box-shadow: 0 0 0 2px var(--ring-color, rgba(99,102,241,0.5)) inset, 0 8px 24px rgba(0,0,0,0.10); }
        .theme-card-disabled { opacity: 0.5; pointer-events: none; cursor: not-allowed; }


        input:-webkit-autofill,
        input:-webkit-autofill:hover, 
        input:-webkit-autofill:focus, 
        input:-webkit-autofill:active {
            -webkit-transition: background-color 99999s ease-out;
            -webkit-transition-delay: 99999s;
            -webkit-text-fill-color: #475569 !important; 
        }

        html.dark input:-webkit-autofill,
        html.dark input:-webkit-autofill:hover, 
        html.dark input:-webkit-autofill:focus, 
        html.dark input:-webkit-autofill:active {
            -webkit-text-fill-color: #CBD5E1 !important;
            box-shadow: 0 0 0px 1000px var(--el-fill-color-blank) inset !important;
            transition: background-color 5000s ease-in-out 0s;
        }
        
        #custom-tooltip {
            z-index: 100;
            transition: opacity 0.1s ease-in-out;
        }

        .card-status-tag {
            display: none;
            align-items: center;
            gap: 4px;
            font-size: 11px;
            font-weight: 500;
            line-height: 1.4;
            padding: 2px 8px;
            border-radius: 9999px;
            white-space: nowrap;
            pointer-events: none;
            opacity: 0;
            transition: opacity 0.28s ease;
        }
        .card-status-tag.visible {
            display: inline-flex;
            opacity: 1;
        }
        .card-status-tag.checking {
            background: rgba(234, 179, 8, 0.15);
            color: #b45309;
        }
        html.dark .card-status-tag.checking {
            color: #fbbf24;
        }
        .card-status-tag.online {
            background: var(--accent-soft);
            color: var(--primary);
        }
        html.dark .card-status-tag.online {
            color: var(--primary);
        }
        .card-status-tag.slow {
            background: rgba(249, 115, 22, 0.15);
            color: #ea580c;
        }
        html.dark .card-status-tag.slow {
            color: #fb923c;
        }
        .card-status-tag.offline {
            background: rgba(239, 68, 68, 0.15);
            color: #dc2626;
        }
        html.dark .card-status-tag.offline {
            color: #f87171;
        }
    </style>
    <!-- 组件样式不参与首屏渲染，异步加载以免阻塞时钟和书签的首次绘制。 -->
    <link rel="stylesheet" href="${uiAssets.css.url}" media="print" onload="this.media='all'">
    <noscript><link rel="stylesheet" href="${uiAssets.css.url}"></noscript>
    <style id="nav-styles">${navigationStyles}</style>
    <link rel="preconnect" href="https://api.xinac.net">
    <link rel="dns-prefetch" href="https://tj.wgh.me">
    <script>
        (function () {
            // 主题白名单：扩展放行
            const __THEME_ALLOWED = /^(background|foreground|card|card-foreground|primary|primary-foreground|secondary|secondary-foreground|muted|muted-foreground|accent|accent-foreground|border|input|ring|ring-offset|radius|popover|popover-foreground|destructive|destructive-foreground|success|warning|sidebar|sidebar-foreground|sidebar-primary|sidebar-primary-foreground|sidebar-accent|sidebar-accent-foreground|sidebar-border|sidebar-ring|chart-1|chart-2|chart-3|chart-4|chart-5|shadow-color|font-sans|font-serif|font-mono|font-family)$/;
            // CSS 值消毒：白名单只放行颜色/长度/字体栈常用字符
            const __SAFE_CSS_VALUE = /^[a-zA-Z0-9#%.,()\/ '"_+-]{1,160}$/;
            function __safeCssValue(v) {
                const s = String(v == null ? '' : v).trim();
                return __SAFE_CSS_VALUE.test(s) ? s : '';
            }
            // 导入主题 JSON 消毒器
            const __THEME_KEY = /^[a-z0-9-]{1,40}$/i;
            function __sanitizeLayer(src, limit) {
                const out = {};
                let n = 0;
                if (!src || typeof src !== 'object' || Array.isArray(src)) return { layer: out, n: 0 };
                const keys = Object.keys(src); 
                for (let i = 0; i < keys.length && n < limit; i++) {
                    const k = keys[i];
                    if (!__THEME_KEY.test(k) || !__THEME_ALLOWED.test(k)) continue;
                    const v = src[k];
                    if (typeof v !== 'string') continue;
                    const sv = v.trim();
                    if (!sv || sv.length > 160) continue;
                    out[k] = sv;
                    n++;
                }
                return { layer: out, n: n };
            }
            window.__sanitizeThemeData = function (raw) {
                const empty = { data: null, validCount: 0, name: '' };
                if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return empty;
                // 兼容三种形态：{ data: {...} }、tweakcn 的 { name, cssVars: {...} }、裸 { light, dark, theme }
                let src = raw;
                if (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)) src = raw.data;
                else if (raw.cssVars && typeof raw.cssVars === 'object' && !Array.isArray(raw.cssVars)) src = raw.cssVars;
                const data = {};
                let validCount = 0;
                const layers = ['light', 'dark', 'theme'];
                for (let i = 0; i < layers.length; i++) {
                    const r = __sanitizeLayer(src[layers[i]], 64);
                    if (r.n) data[layers[i]] = r.layer;
                    validCount += r.n;
                }
                const fonts = src.fonts;
                if (fonts && typeof fonts === 'object' && !Array.isArray(fonts)) {
                    const sans = fonts.sans || fonts.fontSans || fonts.fontFamily;
                    if (typeof sans === 'string' && sans.length <= 160) {
                        data.fonts = { sans: sans };
                        validCount++;
                    }
                }
                const name = typeof raw.name === 'string'
                    ? raw.name.split('').filter(function(ch){ var c = ch.charCodeAt(0); return c >= 32 && c !== 127; }).join('').trim().slice(0, 64)
                    : '';
                // 至少要有一种模式的有效色值，否则视为无效主题；仅有 theme 层时视为浅色/深色共用（与 fetchTheme 处理一致）
                if (!validCount) return { data: null, validCount: 0, name: name };
                if (!data.light && !data.dark) {
                    if (!data.theme) return { data: null, validCount: 0, name: name };
                    data.light = Object.assign({}, data.theme);
                    data.dark = Object.assign({}, data.theme);
                }
                return { data: data, validCount: validCount, name: name };
            };
            function __lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 忽略 */ } }
            function __lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* 忽略 */ } }
            function __appendFontStylesheet(link, href) {
                link.rel = 'stylesheet';
                link.media = 'print';
                link.onload = function () { link.media = 'all'; link.onload = null; };
                link.onerror = function () { if (link.parentNode) link.parentNode.removeChild(link); };
                link.href = href;
                document.head.appendChild(link);
            }

            window.__loadGoogleFont = function (family) {
                // 默认不加载 Google Fonts：国内网络通常不可达，反而白白拖慢首屏。
                // 如需启用，在页面里设置 window.__ENABLE_REMOTE_FONTS__ = true。
                if (window.__ENABLE_REMOTE_FONTS__ !== true) return;
                if (family) {
                    try {
                        const name = family.split(',')[0].replace(/["']/g, '').trim();
                        if (name && /^[A-Za-z0-9 _-]+$/.test(name)) {
                            document.querySelectorAll('link[data-theme-font][data-family="' + name.replace(/"/g, '') + '"]').forEach(el => el.remove());
                            const link = document.createElement('link');
                            link.setAttribute('data-theme-font', '1');
                            link.setAttribute('data-family', name.replace(/"/g, ''));
                            __appendFontStylesheet(link, 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(name).replace(/%20/g, '+') + ':wght@400;500;600;700&display=swap');
                        }
                    } catch (e) { /* 加载失败忽略 */ }
                }
            };

            function __ensureCnFallback(stack) {
                if (!stack) return stack;
                // 中文兜底：windows上Noto(异步加载 500 档) ,macOS上PingFang
                let s = String(stack).replace(/[, ]*sans-serif$/i, '').trim();
                if (/Noto Sans SC/i.test(s)) return s + ', sans-serif';
                if (/Microsoft YaHei|Microsoft Yahei/i.test(s)) {
                    s = s.replace(/(,\s*)['"]?Microsoft Ya[Hh]ei['"]?/i, ", 'Noto Sans SC', 'Microsoft YaHei'");
                    return s + ', sans-serif';
                }
                return s + ", 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif";
            }
            // 应用外部主题变量
            window.__applyThemeVars = function (themeData, isDark) {
                document.querySelectorAll('[data-theme-var]').forEach(el => el.remove());
                if (!themeData) return;
                const layer = (isDark ? themeData.dark : themeData.light) || themeData.light || {};
                const set = Object.assign({}, layer);

                {
                    let fv = set['font-sans'] || set['fontSans'] || set['fontFamily'] || set['font'];
                    if (!fv && themeData.fonts) {
                        const fo = themeData.fonts;
                        fv = fo.sans || fo.fontSans || fo.fontFamily || fo.font;
                    }
                    if (fv) {
                        fv = __ensureCnFallback(fv);
                        set['font-sans'] = fv;
                        set['font-family'] = fv;

                        window.__loadGoogleFont(fv);
                    }
                }
                const parts = [];
                for (const [k, v] of Object.entries(set)) {
                    if (!__THEME_ALLOWED.test(k)) continue;
                    const sv = __safeCssValue(v);
                    if (!sv) continue; // 非法值直接丢弃，防止 CSS 注入
                    if (k === 'radius' && /^[, ]*0(px|rem)?[, ]*$/.test(sv)) continue;
                    parts.push('--' + k + ':' + sv);
                }
                // 应用私有变量
                const fg = __safeCssValue(set['foreground']) || 'var(--foreground)';
                const card = __safeCssValue(set['card']) || 'var(--card)';
                const primary = __safeCssValue(set['primary']) || 'var(--primary)';
                parts.push('--menu-hover:color-mix(in oklab,' + fg + ' 10%,' + card + ')');
                parts.push('--accent-soft:color-mix(in oklab,' + primary + ' 12%,' + card + ')');
                if (!parts.length) return;
                const style = document.createElement('style');
                style.setAttribute('data-theme-var', '1');
                style.textContent = ':root{' + parts.join(';') + '}';
                document.head.appendChild(style);
            };

            let _tdRaw, _tdObj, _tdHas = false;
            window.__getThemeData = function () {
                let raw;
                try { raw = localStorage.getItem('themeData'); } catch (e) { return null; }
                if (_tdHas && raw === _tdRaw) return _tdObj;
                _tdHas = true; _tdRaw = raw;
                try { _tdObj = JSON.parse(raw || 'null'); } catch (e) { _tdObj = null; }
                return _tdObj;
            };

            let isDark = false;
            try { isDark = localStorage.getItem('theme') === 'dark'; } catch { /* 默认亮色 */ }
            window.isDarkTheme = isDark;
            if (isDark) document.documentElement.classList.add('dark');

            window.__PUBLISHED_THEME = "__NAV_PUBLISHED_THEME__";
            // 服务端注入：默认图标 API（为空则走 /api/icon 代理）与首屏公开数据
            window.__ICON_API_DIRECT__ = "__NAV_ICON_DIRECT__";
            window.__NAV_BOOTSTRAP__ = "__NAV_BOOTSTRAP__";
            try {
                var _pt = window.__PUBLISHED_THEME;
                if (typeof _pt === 'string') _pt = null; 
                var _local = window.__getThemeData();
                var _localUp = Number(localStorage.getItem('themeUpdatedAt') || 0);

                var _own = localStorage.getItem('themePersonal') === '1';

                var _keep = _own || (!!_local && _localUp > (_pt && _pt.updatedAt ? _pt.updatedAt : 0));
                if (_pt && _pt.updatedAt && !_keep) {
                    __lsSet('themePersonal', '0');
                    if (_pt.data) {
                        __lsSet('themeData', JSON.stringify(_pt.data));
                        if (_pt.name) __lsSet('themeName', _pt.name);
                        __lsSet('themeKind', _pt.kind || 'custom');
                        if (_pt.source) __lsSet('themeSource', _pt.source);
                        __lsSet('themeUpdatedAt', String(_pt.updatedAt));
                        _local = _pt.data;
                    } else {
                        __lsDel('themeData');
                        __lsDel('themeName');
                        __lsDel('themeKind');
                        __lsDel('themeSource');
                        __lsSet('themeUpdatedAt', String(_pt.updatedAt));
                        _local = null;
                    }
                }
                if (_local) window.__applyThemeVars(_local, isDark);
            } catch (e) {
                if (window.__getThemeData()) window.__applyThemeVars(window.__getThemeData(), isDark);
            }
            // 中文字体直接使用系统字体栈（PingFang SC / Microsoft YaHei），不再请求 Google Fonts。
        })();
    </script>
    <!-- 网站统计：等首屏加载完成后再空闲加载，避免第三方脚本占用主线程。 -->
    <script>
        addEventListener('load', function () {
            var idle = window.requestIdleCallback || function (fn) { setTimeout(fn, 1200); };
            idle(function () {
                var s = document.createElement('script');
                s.src = 'https://tj.wgh.me/script.js';
                s.async = true;
                s.setAttribute('data-website-id', '6fa0af14-175e-4ec6-9c80-17658385f446');
                document.head.appendChild(s);
            });
        }, {once: true});
    </script>
</head>

<body class="min-h-screen font-sans text-base-foreground transition-colors duration-300">
    <div id="lake-scene" class="scene-fallback" aria-hidden="true"></div>
    <script>${initialWallpaperScript}</script>

    <div class="nav-hero">
        <header id="nav-tools">
            <button type="button" id="color-mode-toggle" aria-label="切换颜色模式">
                <svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor">
                    <path class="moon" d="M10 7a7 7 0 0 0 12 4.9v.1c0 5.523-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2h.1A6.98 6.98 0 0 0 10 7m-6 5a8 8 0 0 0 15.062 3.762A9 9 0 0 1 8.238 4.938A8 8 0 0 0 4 12"/>
                    <path class="sun" d="M12 18a6 6 0 1 1 0-12a6 6 0 0 1 0 12M11 1h2v3h-2zm0 19h2v3h-2zM3.515 4.929l1.414-1.414L7.05 5.636L5.636 7.05zM16.95 18.364l1.414-1.414l2.121 2.121l-1.414 1.414zm2.121-14.85l1.414 1.415l-2.121 2.121l-1.414-1.414zM5.636 16.95l1.414 1.414l-2.121 2.121l-1.414-1.414zM23 11v2h-3v-2zM4 11v2H1v-2z"/>
                </svg>
            </button>
        </header>
        <time id="nav-clock" class="nav-clock"></time>
        <p id="nav-date" class="nav-date"></p>
        <p id="nav-description" class="nav-description" hidden></p>
        <div id="nav-weather" class="nav-weather" hidden aria-live="polite"></div>
        <div class="nav-search glass" role="search" hidden>
            <div class="relative" id="search-engine-wrapper">
                <button id="search-engine-btn" aria-controls="search-engine-menu" title="选择搜索引擎">
                    <span id="current-engine-icon"></span>
                    <span id="current-engine-label">本站</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
                </button>
                <div id="search-engine-menu" class="hidden absolute top-full left-0 mt-2 bg-card border border-line dropdown-enter">
                    <div class="py-1" id="search-engine-list">
                        <div class="px-3 py-2 text-xs font-semibold text-muted-foreground">搜索引擎</div>
                    </div>
                </div>
            </div>
            <span class="nav-rule"></span>
            <input type="text" id="search-input" autocomplete="off" spellcheck="false" aria-label="搜索" aria-keyshortcuts="/" placeholder="搜索书签、描述、网址或分类">
            <kbd aria-hidden="true">/</kbd>
            <button id="clear-search-button" aria-label="清空搜索" class="hidden">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
            <button id="search-button" aria-label="搜索">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.6" cy="10.6" r="7.5"/><path d="m16.3 16.3 4.6 4.6"/></svg>
            </button>
        </div>
    </div>

    <script>${initialHeroScript}</script>
    <div id="nav-ui"></div>

    <main class="nav-main">
        <div id="links-error" role="alert" hidden>
            <span id="links-error-text"></span>
            <button id="download-draft" type="button" onclick="downloadLinksDraft()" hidden>下载草稿</button>
            <button id="retry-links" type="button" onclick="retryLoadLinks()">重试</button>
        </div>
        <div id="bookmark-batch" role="group" aria-label="批量管理分类和书签">
            <label><input type="checkbox" id="select-all-bookmarks"><span id="select-all-label">全选</span></label>
            <span id="bookmark-count" role="status">已选 0 个书签</span>
            <button type="button" id="batch-menu-toggle" aria-haspopup="menu" aria-controls="batch-menu" aria-expanded="false" disabled>
                <span id="batch-action-label">批量操作</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
            </button>
        </div>
        <div id="batch-menu" class="bookmark-action-menu" role="menu" aria-labelledby="batch-menu-toggle" hidden>
            <button type="button" role="menuitem" tabindex="-1" id="clear-bookmarks" disabled>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/></svg>
                取消选择
            </button>
            <button type="button" role="menuitem" tabindex="-1" id="private-bookmarks" disabled>
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v2"/></svg>
                设为私密
            </button>
            <button type="button" role="menuitem" tabindex="-1" id="public-bookmarks" disabled>
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M7 10V7a5 5 0 0 1 9.9-1m-4.9 9v2"/></svg>
                取消私密
            </button>
            <hr role="separator">
            <button type="button" role="menuitem" tabindex="-1" id="delete-bookmarks" disabled>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/></svg>
                批量删除
            </button>
        </div>
        <p id="nav-message" role="status" hidden></p>
        <!-- 添加分类按钮 (仅编辑模式显示) -->
        <div id="add-category-container" class="hidden mb-8">
            <button onclick="addCategory()" class="w-full py-4 rounded-[var(--radius-2xl)] border-2 border-dashed border-line dark:border-line text-muted-foreground hover:border-accent hover:text-accent dark:hover:border-accent dark:hover:text-accent hover:bg-[color-mix(in_oklab,var(--accent)_50%,transparent)] dark:hover:bg-[color-mix(in_oklab,var(--secondary)_50%,transparent)] transition-all flex items-center justify-center gap-2 group">
                <div class="w-8 h-8 rounded-full bg-muted dark:bg-muted group-hover:bg-soft dark:group-hover:bg-soft flex items-center justify-center transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                </div>
                <span class="font-medium text-lg">新建分类</span>
            </button>
        </div>

        <!-- 内容渲染容器 -->
        <div id="sections-container"></div>

        <!-- 页面工具固定在右下角，按钮保持同一条垂直边线 -->
        <div id="floating-page-tools" class="nav-page-tools fixed bottom-8 right-8 z-50">
            <button id="fullscreen-btn" type="button" aria-label="进入全屏" aria-pressed="false"
                class="w-12 h-12 flex items-center justify-center transition-transform hover:scale-110">
                <svg data-fullscreen-enter class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>
                </svg>
                <svg data-fullscreen-exit class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>
                </svg>
            </button>
            <button id="back-to-top-btn" onclick="scrollToTop()" aria-label="返回顶部" class="hidden w-12 h-12 flex items-center justify-center transition-transform hover:scale-110 has-tooltip" data-tooltip="返回顶部">
                <svg class="w-6 h-6" viewBox="0 0 1024 1024" fill="currentColor" aria-hidden="true"><path d="M572.235 205.282v600.365a30.118 30.118 0 1 1-60.235 0V205.282L292.382 438.633a28.913 28.913 0 0 1-42.646 0 33.43 33.43 0 0 1 0-45.236l271.058-288.045a28.913 28.913 0 0 1 42.647 0L834.5 393.397a33.43 33.43 0 0 1 0 45.176 28.913 28.913 0 0 1-42.647 0l-219.618-233.23z"/></svg>
            </button>
        </div>
        
    </main>

    <!-- 书签操作浮层由全部卡片共用，放在分类的绘制边界之外。 -->
    <div id="card-menu" class="bookmark-action-menu w-28 bg-card rounded-xl shadow-xl ring-1 ring-black/5 dark:ring-white/10 p-1" role="group" aria-label="书签操作" hidden>
        <button type="button" class="menu-edit w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-base-foreground dark:text-base-foreground hover:bg-soft dark:hover:bg-[color-mix(in_oklab,var(--muted)_60%,transparent)] hover:text-accent transition-colors flex items-center gap-2">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
            编辑
        </button>
        <button type="button" class="menu-delete w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-base-foreground dark:text-base-foreground hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 transition-colors flex items-center gap-2">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            删除
        </button>
    </div>

    <div id="loading-mask" class="fixed inset-0 z-30 hidden flex flex-col items-center justify-center transition-opacity">
        <div class="relative w-16 h-16">
            <div class="absolute inset-0 w-full h-full rounded-full loading-spinner-track"></div>
            <div class="absolute inset-0 w-full h-full rounded-full loading-spinner-arc animate-spin"></div>
        </div>
        <p class="mt-4 text-accent font-medium animate-pulse tracking-wide">加载中...</p>
    </div>

    <!-- Tooltip Container -->
    <div id="custom-tooltip" class="fixed hidden pointer-events-none max-w-xs whitespace-pre-wrap border leading-relaxed tracking-wide backdrop-blur-sm rounded-xl shadow-glass px-4 py-2 text-sm transition-opacity duration-150
        bg-card dark:bg-card text-base-foreground dark:text-base-foreground border-[color-mix(in_oklab,var(--border)_50%,transparent)] dark:border-[color-mix(in_oklab,var(--border)_50%,transparent)]">
    </div>

    <script id="nav-app">
    const customAlert = (...args) => NavUI.alert(...args);
    const customConfirm = (...args) => NavUI.confirm(...args);
    let ui = {};
    let editingBookmark = null;
    let isEditMode = false;
    let isLoggedIn = false;
    // 旧数据的菜单回退由服务端统一处理。客户端只使用当前用户可见的数据。
    let sidebarMenus = [];

    const categories = {};
    let currentEngine;
    let initialDragState = { category: null, index: -1 };

    let latencyResults = {};
    let checkAllRunning = false;

    function siteKey(url) {
        return String(url || '')
            .replace(/^[a-z]+:\\/\\//i, '')
            .replace(/\\/+$/, '')
            .toLowerCase();
    }

    function findCardsByUrl(rawUrl) {
        const out = [];
        document.querySelectorAll('[data-url]').forEach((c) => {
            if (c.getAttribute('data-url') === rawUrl) out.push(c);
        });
        return out;
    }

    function renderStatus(card, state) {
        const tag = card.querySelector('.card-status-tag');
        if (!tag) return;
        tag.classList.remove('checking', 'online', 'slow', 'offline');
        if (state === 'checking') {
            tag.classList.add('checking', 'visible');
            tag.textContent = '检测中...';
            tag.title = '';
        } else if (state && state.online) {
            const latency = Number(state.latency) || 0;
            const isLocal = state.source === 'local';
            if (!isLocal && latency > 1000) {
                tag.classList.add('offline', 'visible');
            } else if (latency > 300) {
                tag.classList.add('slow', 'visible');
            } else {
                tag.classList.add('online', 'visible');
            }
            tag.textContent = latency + 'ms';
            tag.title = state.status != null ? ('HTTP ' + state.status + '，耗时 ' + latency + 'ms') : ('在线 ' + latency + 'ms');
        } else {
            tag.classList.add('offline', 'visible');
            tag.textContent = '离线';
            tag.title = state && state.status != null ? ('HTTP ' + state.status) : '离线或超时';
        }
    }

    async function localProbe(url) {
        const start = Date.now();
        const TIMEOUT = 3000;
        return new Promise((resolve) => {
            let settled = false;
            let overallTimer = null;
            let img = null;
            const controller = new AbortController();

            const finish = (result) => {
                if (settled) return;
                settled = true;
                if (overallTimer) { clearTimeout(overallTimer); overallTimer = null; }
                try { controller.abort(); } catch (_) {}
                if (img) {
                    img.onload = null;
                    img.onerror = null;
                    img.src = '';
                    img = null;
                }
                resolve(Object.assign({ latency: Date.now() - start }, result));
            };

            overallTimer = setTimeout(
                () => finish({ online: false, status: 'error', source: 'local' }),
                TIMEOUT + 200
            );

            fetch(url, {
                mode: 'no-cors',
                redirect: 'follow',
                cache: 'no-store',
                signal: controller.signal
            }).then(() => finish({ online: true, status: 200, source: 'local' }))
              .catch(() => {});

            try {
                img = new Image();
                img.onload = () => finish({ online: true, status: 200, source: 'local' });
                img.onerror = () => {};
                const cleanUrl = new URL(url).origin;
                img.src = cleanUrl + '/favicon.ico?_t=' + Date.now();
            } catch (e) {
                img = null;
            }
        });
    }

    // 一键检测：最大并发 5 的队列，检测全部站点
    async function checkAllSites() {
        if (!isLoggedIn) { alert('请先登录后再使用检测功能'); return; }
        if (checkAllRunning) return;
        if (!await customConfirm('确定要检测全部站点的存活与延迟吗？')) return;
        checkAllRunning = true;

        ui.checkStatus = '检测中...';

        const links = getAllLinks().filter((l) => l && l.url);
        const total = links.length;

        if (total === 0) {
            checkAllRunning = false;
            ui.checkStatus = '0 个站点';
            return;
        }

        const allCards = document.querySelectorAll('[data-url]');
        allCards.forEach((c) => renderStatus(c, 'checking'));

        links.forEach((l) => { latencyResults[siteKey(l.url)] = 'checking'; });

        const queue = links.slice();
        let doneCount = 0;

        let lastProgressUpdate = 0;
        function updateProgress() {
            const now = Date.now();
            if (now - lastProgressUpdate > 100 || doneCount === total) {
                ui.checkStatus = doneCount + '/' + total;
                lastProgressUpdate = now;
            }
        }

        async function worker() {
            while (queue.length > 0) {
                const link = queue.shift();
                if (!link) continue;             
                const key = siteKey(link.url);                
                const cards = findCardsByUrl(link.url);
                const result = await localProbe(link.url);              
                latencyResults[key] = result;               
                if (cards.length > 0) {
                    cards.forEach((c) => renderStatus(c, result));
                }                
                doneCount++;
                updateProgress(); 
            }
        }

        const tasks = [];
        const concurrency = Math.min(5, queue.length);
        for (let i = 0; i < concurrency; i++) {
            tasks.push(worker());
        }
        
        await Promise.all(tasks);

        checkAllRunning = false;
        ui.checkStatus = '';
    }

    ${landscapeScript}
    ${navigationScript}
    function logAction(action, details) {
        console.log(\`\${new Date().toISOString()}: \${action} - \`, details);
    }

    // 搜索引擎
    const searchEngines = {
        baidu: "https://www.baidu.com/s?wd=",
        bing: "https://www.bing.com/search?q=",
        google: "https://www.google.com/search?q=",
        site: ""
    };
    
    // 搜索引擎显示名称映射
    const searchEngineLabels = {
        baidu: "百度",
        bing: "必应",
        google: "谷歌",
        site: "本站"
    };

    // 搜索引擎图标映射 (SVG路径)
    const searchEngineIcons = {
        site: '<svg width="16" height="16" fill="currentColor" viewBox="0 0 1024 1024" aria-hidden="true"><path d="M238.4 360h248c9.6 0 16-6.4 16-16s-6.4-16-16-16H238.4c-9.6 0-16 6.4-16 16s6.4 16 16 16z m0 112H576c9.6 0 16-6.4 16-16s-6.4-16-16-16H238.4c-9.6 0-16 6.4-16 16s6.4 16 16 16z m448 80h-448c-9.6 0-16 6.4-16 16s6.4 16 16 16H688c9.6 0 16-6.4 16-16s-8-16-17.6-16z m182.4-347.2H152c-14.4 0-25.6 11.2-25.6 25.6v452.8c0 14.4 11.2 25.6 25.6 25.6h284.8c0 1.6-1.6 4.8-1.6 6.4v75.2H336c-14.4 0-25.6 11.2-25.6 25.6v8c0 14.4 11.2 25.6 25.6 25.6h347.2c14.4 0 25.6-11.2 25.6-25.6V816c0-14.4-11.2-25.6-25.6-25.6h-97.6v-75.2c0-3.2 0-4.8-1.6-6.4h284.8c14.4 0 25.6-11.2 25.6-25.6V230.4c0-14.4-11.2-25.6-25.6-25.6z m-17.6 440c0 11.2-9.6 20.8-22.4 20.8H193.6c-12.8 0-22.4-9.6-22.4-20.8V267.2c0-11.2 9.6-20.8 22.4-20.8h635.2c12.8 0 22.4 9.6 22.4 20.8v377.6z"/></svg>',
        baidu:  '<svg width="16" height="16" viewBox="0 0 32 32"><path fill="#4285F4" d="M5.749 16.864c3.48-.744 3-4.911 2.901-5.817c-.172-1.401-1.823-3.853-4.057-3.656c-2.812.249-3.224 4.323-3.224 4.323c-.385 1.88.907 5.901 4.38 5.151zm6.459-6.984c1.923 0 3.475-2.213 3.475-4.948C15.683 2.213 14.136 0 12.214 0c-1.916 0-3.479 2.197-3.479 4.932s1.557 4.948 3.479 4.948zm8.281.328c2.573.344 4.213-2.401 4.547-4.479c.333-2.068-1.333-4.484-3.145-4.896c-1.823-.421-4.079 2.5-4.307 4.401c-.24 2.333.333 4.651 2.895 4.979zm10.178 3.505c0-.995-.817-3.995-3.88-3.995c-3.057 0-3.48 2.828-3.48 4.828c0 1.907.157 4.563 3.98 4.48c3.807-.095 3.391-4.319 3.391-5.319zm-3.864 8.714s-3.985-3.077-6.303-6.4c-3.145-4.901-7.62-2.907-9.115-.423c-1.489 2.511-3.812 4.084-4.14 4.505c-.333.412-4.797 2.823-3.803 7.224c1 4.401 4.479 4.323 4.479 4.323s2.557.251 5.548-.416c2.984-.667 5.547.161 5.547.161s6.943 2.333 8.864-2.147c1.896-4.495-1.083-6.812-1.083-6.812z"/></svg>',
        bing:   '<svg width="16" height="16" viewBox="0 0 32 32"><path fill="#008373" d="m4.807 0l6.391 2.25v22.495l9.005-5.193l-4.411-2.073l-2.786-6.932l14.188 4.984v7.245L11.204 32l-6.396-3.563z"/></svg>',
        google: '<svg width="16" height="16" viewBox="0 0 256 262"><path fill="#4285F4" d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"/><path fill="#34A853" d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"/><path fill="#FBBC05" d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z"/><path fill="#EB4335" d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"/></svg>'
    };

    const engineList = ['site', 'baidu', 'bing', 'google'];

    function renderSearchEngineMenu() {
        const container = document.getElementById('search-engine-list');
        const title = container.querySelector('div');
        container.innerHTML = '';
        container.appendChild(title);

        engineList.forEach(key => {
            const label = searchEngineLabels[key];
            const icon = searchEngineIcons[key];
            
            const btn = document.createElement('button');
            btn.className = "w-full text-left px-3 py-2.5 text-sm text-base-foreground dark:text-base-foreground hover:bg-soft dark:hover:bg-muted hover:text-accent transition-colors flex items-center gap-3";
            btn.onclick = () => selectSearchEngine(key, label);
            
            btn.innerHTML = \`\${icon}<span>\${label}</span>\`;
            
            container.appendChild(btn);
        });
    }

    function updateSearchEngineUI(value) {
        const label = searchEngineLabels[value] || "本站";
        const icon = searchEngineIcons[value] || searchEngineIcons['site'];
        
        document.getElementById('current-engine-label').textContent = label;
        document.getElementById('current-engine-icon').innerHTML = value === 'site' ? '' : icon;
        searchInput.placeholder = value === 'site' ? '搜索书签、描述、网址或分类' : '使用' + label + '搜索';
    }

    // HTML 已含经服务端校验、过滤后的公开数据。解析完成即可使用搜索和链接，
    // 随后将展示状态交给 Vue。此路径不授予写权限，也不会请求管理员数据。
    let pendingBoot = null;
    function initPublicPage() {
        ui.remember = localStorage.getItem('savePreferences') === 'true';
        ui.appLayout = localStorage.getItem('appLayout') === 'true';
        initPublicNavigation();
        const boot = window.__NAV_BOOTSTRAP__;
        if (boot?.categories && Array.isArray(boot.menus)) {
            displayLinks(boot);
            confirmedLinks = boot;
            // 首屏数据只消费一次，登录校验后不必再请求同一份公开数据并重绘一遍。
            pendingBoot = boot;
        }
    }
    document.addEventListener('DOMContentLoaded', async () => {
        if (!window.NavUI) return;
        const loadingMask = document.getElementById('loading-mask');
        if (!confirmedLinks) loadingMask.classList.remove('hidden');
        try {
            initializeUIComponents();
            await checkLoginStatusAndLoad();
        } finally {
            loadingMask.classList.add('hidden');
        }
        document.addEventListener('visibilitychange', async () => {
            if (document.visibilityState === 'visible' && isLoggedIn) {
                await validateToken();
                pullThemeFromKv(); 
            }
        });
    });

    async function checkLoginStatusAndLoad() {
        isLoggedIn = await validateToken() === true;
        await loadLinks();
        pullThemeFromKv();
    }

    function initializeUIComponents() {
        const searchMenu = document.getElementById('search-engine-menu');
        ui = Object.assign(NavUI.mount({
            dialogCss: '${uiAssets.dialogCss}',
            wallpaperScene: lakeScene,
            all: ALL_GROUPS, select: selectCategory, collapse: collapseSidebar,
            toggleEdit: toggleEditMode, editMenu: openMenuEditor, saveMenu, renderSort,
            editCategoryIcon: name => editCategory(name, {iconOnly: true}),
            login: toggleLogin, submitLogin, saveBookmark, saveCategory, checkAll: checkAllSites, exportData, importData,
            closeSearchMenu: () => searchMenu.classList.add('hidden'),
            layout: toggleAppLayout, applyAppearance, saveAppearance, resetAppearance, updateLayout, resetLayout,
            remember: rememberPreferences,
            openTheme: openThemeDialog, refreshTheme: refreshThemeUI, applyTheme: applyCustomTheme,
            exportTheme: openThemeExportDialog, importTheme: openThemeImportDialog,
            pickTheme: pickThemeFile, copyTheme: copyThemeJson, downloadTheme: downloadThemeJson,
            applyImport: applyThemeJsonFlow, resetImport: resetThemeImportStage,
        }), ui);
        initColorMode();
        initBookmarkSelection();
    }

    function initPublicNavigation() {
        const searchWrapper = document.getElementById('search-engine-wrapper');
        const searchMenu = document.getElementById('search-engine-menu');
        renderSearchEngineMenu();
        currentEngine = (ui.remember && localStorage.getItem('searchEngine')) || 'site';
        updateSearchEngineUI(currentEngine);
        document.getElementById('search-engine-btn').onclick = () => {
            ui.settings = false;
            searchMenu.classList.toggle('hidden');
        };
        document.addEventListener('click', e => {
            if (!searchWrapper.contains(e.target)) searchMenu.classList.add('hidden');
        });
        initNavigation();
        initSearch({
            searchButton: document.getElementById('search-button'),
            clearSearchButton: document.getElementById('clear-search-button'),
        });
        setupTooltipDelegation();
    }

    function rememberPreferences(enabled) {
        ui.remember = enabled;
        safeSetItem('savePreferences', enabled);
        if (enabled) safeSetItem('searchEngine', currentEngine);
        else safeRemoveItem('searchEngine');
    }

    function selectSearchEngine(value, label) {
        currentEngine = value;
        updateSearchEngineUI(value);
        
        if (ui.remember) {
            localStorage.setItem('searchEngine', value);
        }
        document.getElementById('search-engine-menu').classList.add('hidden');
        filterBookmarks();
        searchInput.focus();
    }


    function getAllLinks() {
        return Object.values(categories).map(category => category.links || []).flat();
    }

    function renderSidebarMenus(names) {
        const assigned = new Set();
        const visible = new Set(names);
        ui.names = names;
        ui.groups = sidebarMenus.map(menu => {
            const children = menu.children.filter(name => visible.has(name) || !Object.hasOwn(categories, name));
            children.forEach(name => assigned.add(name));
            return { ...menu, children };
        });
        ui.ungrouped = names.filter(name => !assigned.has(name));
        ui.ungroupedIcons = Object.fromEntries(ui.ungrouped.map(name =>
            [name, categories[name]?.icon || '${UNGROUPED_CATEGORY_ICON}']));
    }

    function createMenuId(name) {
        const base = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'menu';
        let id = base;
        let suffix = 2;
        const used = new Set(sidebarMenus.map(menu => menu.id));
        while (used.has(id)) id = (base.slice(0, 26) + '-' + suffix++).slice(0, 48);
        return id;
    }

    function openMenuEditor(menuId) {
        if (!isEditMode) return;
        const menu = sidebarMenus.find(item => item.id === menuId);
        const selected = new Set(menu?.children || []);
        // 还没有同名分类的快捷入口也需要保留。
        const names = [...new Set([...selected, ...Object.keys(categories)])];
        ui.editor = {
            id: menuId, name: menu?.name || '', icon: menu?.icon || 'folder',
            count: sidebarMenus.length + (menu ? 0 : 1),
            position: menu ? sidebarMenus.indexOf(menu) : sidebarMenus.length,
            rows: names.map(name => ({
                name, checked: selected.has(name),
                icon: menu?.childIcons && Object.hasOwn(menu.childIcons, name) ? menu.childIcons[name] : 'bookmark'
            })),
            deleting: false, busy: false, error: '',
        };
    }

    async function saveMenu(deleting) {
        const editor = ui.editor;
        if (!editor || !isEditMode || !isLoggedIn || editor.busy) return;
        const next = sidebarMenus.filter(item => item.id !== editor.id);
        let expanded = ui.expanded === editor.id ? null : ui.expanded;
        if (!deleting) {
            const name = editor.name.trim();
            if (!name || next.some(item => item.name === name)) {
                editor.error = name ? '菜单名称不能重复' : '请输入菜单名称';
                return;
            }
            const checked = editor.rows.filter(row => row.checked);
            const icons = checked.filter(row => row.icon !== 'bookmark');
            expanded = editor.id || createMenuId(name);
            const item = {id: expanded, name, icon: editor.icon, children: checked.map(row => row.name)};
            if (icons.length) item.childIcons = Object.fromEntries(icons.map(row => [row.name, row.icon]));
            next.splice(editor.position, 0, item);
        }
        editor.busy = true;
        try {
            // 只写菜单，不用当前页面的分类副本覆盖书签。
            if (!await saveDataToServer('保存一级菜单', { menus: next }) || !isEditMode) return;
            sidebarMenus = next;
            ui.expanded = expanded;
            ui.editor = null;
            renderCategoryButtons();
        } finally {
            editor.busy = false;
        }
    }

    // 改名时只传一个分类，删除时一次清理所有相关菜单及其专属图标。
    function menusAfterCategoryChange(names, newName = null) {
        const changed = name => names.has(name);
        if (!sidebarMenus.some(menu => menu.children.some(changed))) return;
        return sidebarMenus.map(menu => {
            const oldName = menu.children.find(changed);
            if (!oldName) return menu;
            const children = [...new Set(menu.children.map(child => changed(child) ? newName : child).filter(Boolean))];
            const {childIcons, ...updated} = menu;
            const icons = Object.entries(childIcons || {}).filter(([key]) => !changed(key));
            if (newName && childIcons && Object.hasOwn(childIcons, oldName)) icons.push([newName, childIcons[oldName]]);
            if (icons.length) updated.childIcons = Object.fromEntries(icons);
            return {...updated, children};
        });
    }
    
    // 只在本页内存中保留最近一次确认的数据，避免把私密书签写入浏览器存储。
    let confirmedLinks = null;
    let linksRequest = 0;
    const retryLinks = document.getElementById('retry-links');
    const draftButton = document.getElementById('download-draft');
    let linksDraft = null;

    function clearLinksDraft() {
        linksDraft = null;
        draftButton.hidden = true;
    }

    function downloadLinksDraft() {
        if (!isLoggedIn || !linksDraft) return;
        downloadFile(NavUI.createExportFile(linksDraft, 'json'), 'nav_draft_' + Date.now() + '.json');
    }

    async function retryLoadLinks() {
        if (linksDraft && !await customConfirm('读取成功后会清除本页草稿。请先下载草稿，稍后对照最新版手动合并。继续读取吗？')) return;
        await loadLinks();
    }

    function showLinksConflict(draft, code) {
        linksDraft = draft;
        pauseLinkWrites(true);
        const reason = code === 'WRITE_BUSY' ? '有其他保存请求正在处理，本次未提交。'
            : code === 'REV_CONFLICT' ? '保存冲突，其他页面已更新书签或菜单。'
            : '无法确认保存版本。';
        document.getElementById('links-error-text').textContent =
            reason + '已暂停编辑。草稿仅保留在本页，请先下载，再读取最新版合并。';
        draftButton.hidden = false;
        retryLinks.textContent = '读取最新版';
        linksError.hidden = false;
        linksError.scrollIntoView({block: 'nearest'});
    }

    function validLinks(data) {
        // 接口已补齐旧版菜单并将数组分类转为对象，缺少任一部分都不能覆盖当前画面。
        return !data?.error && Array.isArray(data?.menus) && NavUI.validateImport(data).ok
            && Object.values(data.categories).every(category => Array.isArray(category.links));
    }

    function displayLinks(data, options) {
        const copy = structuredClone(data);
        Object.keys(categories).forEach(key => delete categories[key]);
        Object.assign(categories, copy.categories);
        sidebarMenus = copy.menus;
        renderCategories(options);
    }

    function pauseLinkWrites(restore = false) {
        ui.canWriteLinks = false;
        const wasEditing = isEditMode;
        isEditMode = false;
        updateUIState();
        // 退出编辑时也要清理拖拽预览，恢复最后确认的画面。
        if ((restore || wasEditing) && confirmedLinks) displayLinks(confirmedLinks);
    }

    function showLinksError(code) {
        pauseLinkWrites(ui.canWriteLinks);
        const reason = code === 'DATA_CORRUPT' ? '书签数据已损坏，请检查存储或备份。' : '暂时无法读取书签。';
        document.getElementById('links-error-text').textContent = reason + (isLoggedIn ? '已暂停编辑和导入。' : '');
        linksError.hidden = false;
        if (!sections.children.length) message.hidden = true;
    }

    async function loadLinks() {
        const requestId = ++linksRequest;
        // 初始登录校验也可能遇到网络异常。每次重试按实际发送的凭证核对数据范围。
        const full = !!localStorage.getItem('authToken');
        const boot = pendingBoot || window.__NAV_BOOTSTRAP__;
        pendingBoot = null;
        window.__NAV_BOOTSTRAP__ = null;
        if (isLoggedIn && !full) {
            isLoggedIn = false;
            confirmedLinks = null;
            clearLinksDraft();
            displayLinks({ categories: {}, menus: [] });
        }
        pauseLinkWrites();
        retryLinks.disabled = true;
        retryLinks.textContent = '读取中…';
        try {
            let data = boot;
            // 首屏只注入公开书签。登录后必须收到明确标为完整的响应才允许写入。
            if (full || !boot) {
                const response = await fetchWithAuth('/api/getLinks', {signal: authRequestSignal()});
                data = await response.json();
                if (requestId !== linksRequest) return false;
                if (!response.ok || response.headers.get('X-Nav-Scope') !== (full ? 'full' : 'public')) {
                    throw new Error(data?.error || 'STORAGE_UNAVAILABLE');
                }
            }
            if (!validLinks(data)) throw new Error(data?.error || 'DATA_CORRUPT');
            if (full && !validLinksRev(data.rev)) throw new Error('MISSING_REV');
            isLoggedIn = full;
            updateUIState();
            linksError.hidden = true;
            if (data !== confirmedLinks) {
                if (!boot) clearSearchInput();
                // 从公开首屏切到完整数据时，已显示的图标和正在加载的请求都应保留。
                displayLinks(data, {reusePublic: full && !!confirmedLinks && !confirmedLinks.rev});
            }
            confirmedLinks = data;
            clearLinksDraft();
            ui.canWriteLinks = full;
            return true;
        } catch (error) {
            if (requestId !== linksRequest) return false;
            console.error('Error loading links:', error);
            // 首次访问时完整请求可能失败，此时仍可只读展示已取得的公开书签。
            if (!confirmedLinks && full && validLinks(boot)) {
                displayLinks(boot);
                confirmedLinks = boot;
            }
            showLinksError(error.message);
            return false;
        } finally {
            if (requestId === linksRequest) {
                retryLinks.disabled = false;
                retryLinks.textContent = linksDraft ? '读取最新版' : '重试';
            }
        }
    }

    async function saveDataToServer(actionName, data) {
        const requestId = linksRequest;
        try {
            if (!await enqueueLinksWrite(data)) return false;
            logAction(actionName + '成功', {});
            return true;
        } catch (error) {
            logAction(actionName + '失败', { error: error.message });
            if (error.message !== 'Unauthorized' && requestId === linksRequest && ui.canWriteLinks) {
                if (ui.bookmark || ui.categoryDraft) {
                    showEditError(error.message);
                } else if (ui.editor && data.menus) {
                    ui.editor.error = '菜单保存失败，请重试';
                } else {
                    await customAlert(actionName + '失败，请重试');
                }
            }
            return false;
        }
    }

    function showEditError(reason) {
        const errors = {
            BAD_NAME: ['name', '请填写书签名称，最多 120 个字符。'],
            BAD_URL: ['url', '请填写地址，最多 2048 个字符。'],
            BAD_URL_FORMAT: ['url', '请输入完整的网址，如 https://example.com。'],
            URL_SCHEME: ['url', '地址只支持 https:// 或 http:// 开头。'],
            BAD_TIPS: ['tips', '请检查书签描述。'],
            BAD_ICON: ['icon', '请检查图标地址。'],
            BAD_LINK_CATEGORY: ['category', '请选择已有分类。'],
            BAD_CATEGORY_NAME: ['category', '请填写有效的分类名称，最多 120 个字符。'],
            BAD_CATEGORY_ICON: ['', '请检查分类图标。'],
            DUPLICATE_CATEGORY: ['category', '该分类已存在。'],
            TOO_MANY_CATEGORIES: ['category', '分类数量已达上限。'],
            TOO_MANY_LINKS: ['', '书签数量已达上限，请先删除部分书签。'],
            TOO_LARGE: ['', '书签数据过大，请精简内容后重试。'],
        };
        const [field, message] = Object.hasOwn(errors, reason) ? errors[reason] : ['', '保存失败，请重试。'];
        ui.editError = {field, message};
    }

    async function validateEdit() {
        const requestId = linksRequest;
        if (!isEditMode || savingCategories || !await validateTokenOrRedirect()) return false;
        return isEditMode && !savingCategories && requestId === linksRequest;
    }

    async function addCategory() {
        if (!await validateEdit()) return;
        ui.editError = null;
        ui.categoryDraft = {name: '', oldName: null, icon: '${UNGROUPED_CATEGORY_ICON}'};
    }

    async function editCategory(oldName, {iconOnly = false} = {}) {
        if (!await validateEdit() || !Object.hasOwn(categories, oldName)) return;
        ui.editError = null;
        ui.categoryDraft = {name: oldName, oldName, iconOnly, icon: categories[oldName].icon || '${UNGROUPED_CATEGORY_ICON}'};
    }

    async function saveCategory() {
        if (!isEditMode || !ui.categoryDraft) return;
        const {oldName, iconOnly, name: draftName} = ui.categoryDraft;
        const name = iconOnly || draftName === oldName ? oldName : draftName.trim();
        const icon = ui.categoryDraft.icon || '${UNGROUPED_CATEGORY_ICON}';
        if (name !== oldName && Object.hasOwn(categories, name)) return showEditError('DUPLICATE_CATEGORY');
        let next, menus;
        if (name === oldName) {
            if (icon === (categories[name].icon || '${UNGROUPED_CATEGORY_ICON}')) {
                ui.categoryDraft = null;
                return;
            }
            // 只换图标时保留书签引用，不提交一级菜单或改动关联。
            next = {...categories, [name]: {...categories[name], icon}};
        } else if (oldName === null) {
            next = {...categories, [name]: {isHidden: false, icon, links: []}};
        } else {
            next = Object.fromEntries(Object.entries(categories).map(([key, group]) => key === oldName
                ? [name, {...group, icon, links: group.links.map(link => ({...link, category: name}))}]
                : [key, group]));
            menus = menusAfterCategoryChange(new Set([oldName]), name);
        }
        const check = NavUI.validateImport({categories: next});
        if (!check.ok) return showEditError(check.reason);
        if (!await saveCategories('保存分类', next, menus)) return;
        ui.categoryDraft = null;
        if (name === oldName) {
            if (ui.ungrouped.includes(name)) ui.ungroupedIcons[name] = icon;
            return;
        }
        if (oldName !== null && activeCategory === oldName) activeCategory = name;
        renderCategories();
        if (oldName === null) setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 100);
    }

    async function deleteCategory(category) {
        if (!await validateEdit()) return;
        if (!await customConfirm(\`确定删除 "\${category}" 分类及其所有链接吗？\`)) return;
        const next = {...categories};
        delete next[category];
        if (!await saveCategories('删除分类', next, menusAfterCategoryChange(new Set([category])))) return;
        if (activeCategory === category) activeCategory = null;
        renderCategories();
    }

    async function moveCategory(categoryName, direction) {
        if (!await validateEdit()) return;
        const keys = Object.keys(categories);
        const index = keys.indexOf(categoryName);
        const target = direction === 'top' ? 0 : index + direction;
        if (index < 0 || target < 0 || target >= keys.length || index === target) return;
        keys.splice(index, 1);
        keys.splice(target, 0, categoryName);
        await saveCategoryOrder(keys);
    }

    async function toggleCategoryHidden(category, isHidden) {
        if (!await validateEdit()) return;
        const next = {...categories, [category]: {...categories[category], isHidden}};
        if (await saveCategories('保存分类可见性', next)) renderCategories();
    }
    
    // 分类和卡片数量多时一次性建完会产生长任务：按分类挂载，卡片分片填充并在片间让出主线程。
    async function renderCategories({reusePublic = false} = {}) {
        closeActionMenu();
        const container = document.getElementById('sections-container');
        setupCardDelegation(container);
        const token = {target: null};
        categoryRender = token;
        const mounted = new Map();
        const nextSections = [];
        if (reusePublic) {
            for (const section of container.children) mounted.set(section.dataset.category, section);
        } else container.replaceChildren();
        for (const [category, { links, isHidden }] of Object.entries(categories)) {
            const built = buildCategorySection(category, links, isHidden, mounted.get(category));
            if (!built) continue;
            await fillCategoryCards(built.cardContainer, category, links, token);
            if (token !== categoryRender) return;
            // 整块分类一次性插入，避免卡片逐行出现造成布局偏移。
            if (mounted.size) nextSections.push(built.section);
            else container.appendChild(built.section);
        }
        if (mounted.size) syncChildren(container, nextSections);
        categoryRender = null;
        renderCategoryButtons();
        if (isEditMode && token.target && !filteringBookmarks) selectCategory(token.target);
    }

    // 按完整数据的顺序插入缺项，位置未变的节点始终留在页面上。
    function syncChildren(parent, nodes) {
        let next = parent.firstElementChild;
        for (const node of nodes) {
            if (node === next) next = next.nextElementSibling;
            else parent.insertBefore(node, next);
        }
        while (parent.childElementCount > nodes.length) parent.lastElementChild.remove();
    }

    function yieldToMain() {
        if (window.scheduler?.yield) return window.scheduler.yield();
        return new Promise(resolve => setTimeout(resolve, 0));
    }

    function cardKey(link) {
        return JSON.stringify([link.url, link.name, link.tips || '', link.icon || '', !!link.isPrivate]);
    }

    async function fillCategoryCards(cardContainer, category, links, token) {
        // 同一分类可以有重复书签，每个旧节点只复用一次。
        const existing = new Map();
        for (const card of cardContainer.children) {
            const key = cardKey(card.bookmark);
            if (!existing.has(key)) existing.set(key, []);
            existing.get(key).push(card);
        }
        // 分片期间只收集引用，不把已显示的节点提前移到离屏片段。
        const cards = [];
        let count = 0;
        for (const link of links) {
            const previous = existing.size && existing.get(cardKey(link))?.shift();
            if (previous) {
                previous.bookmark = link;
                cards.push(previous);
                continue;
            }
            const card = createCard(link);
            if (card) cards.push(card);
            if (++count % 4) continue;
            await yieldToMain();
            if (token !== categoryRender) return;
        }
        if (existing.size) syncChildren(cardContainer, cards);
        else cardContainer.append(...cards);
        if (isEditMode) addCardPlaceholder(cardContainer, category);
    }

    function addCardPlaceholder(cardContainer, category) {
        const button = document.createElement('button');
        button.setAttribute('aria-label', '在' + category + '添加书签');
        button.className = 'add-card-placeholder group flex items-center justify-center border-2 border-dashed';
        button.innerHTML = \`
            <div class="w-10 h-10 rounded-full bg-muted dark:bg-muted group-hover:bg-soft dark:group-hover:bg-soft flex items-center justify-center transition-colors pointer-events-none">
                <svg class="w-6 h-6 text-muted-foreground group-hover:text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
            </div>
        \`;
        button.addEventListener('dragover', (e) => {
            e.preventDefault();
            if (draggedCard && draggedCard.parentElement === cardContainer) {
                cardContainer.insertBefore(draggedCard, button);
            }
        });
        button.onclick = () => showAddDialog(category);
        cardContainer.appendChild(button);
    }

    function buildCategorySection(category, links, isHidden, mounted) {
        {
            if (!isLoggedIn && isHidden) return null;
            if (!isEditMode && !links.some(link => isLoggedIn || !link.isPrivate)) return null;
            if (mounted) return {section: mounted, cardContainer: mounted.querySelector('.card-container')};

            const section = document.createElement('div');
            section.className = 'section';
            section.id = sectionId(category);
            section.dataset.category = category;

            // 标题区域
            const titleContainer = document.createElement('div');
            titleContainer.className = 'section-heading';
            
            const title = document.createElement('h2');
            const badge = document.createElement('span');
            badge.className = 'w-1.5 h-5 bg-accent rounded-full inline-block shadow-sm';
            title.append(badge, ' ' + category);
            titleContainer.appendChild(title);

            // 编辑模式下的标题栏操作
            if (isEditMode) {
                const select = document.createElement('input');
                select.type = 'checkbox';
                select.className = 'section-select';
                badge.replaceWith(select);

                const controls = document.createElement('div');
                controls.className = 'flex items-center gap-1 ml-auto bg-[color-mix(in_oklab,var(--muted)_70%,transparent)] dark:bg-[color-mix(in_oklab,var(--muted)_25%,transparent)] p-1 rounded-xl border border-[color-mix(in_oklab,var(--border)_60%,transparent)] dark:border-[color-mix(in_oklab,var(--border)_60%,transparent)] backdrop-blur-sm';
                const btnBase = "w-8 h-8 flex items-center justify-center rounded-lg transition-all duration-200 hover:scale-105 active:scale-95";
                
                controls.innerHTML = \`
                    <!-- 编辑分类 -->
                    <button aria-label="编辑分类" class="\${btnBase} text-muted-foreground hover:text-blue-600 hover:bg-blue-100 dark:text-muted-foreground dark:hover:bg-blue-900/30 dark:hover:text-blue-400 has-tooltip" data-tooltip="编辑名称和图标" data-action="edit" data-category="\${escAttr(category)}">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                    </button>
                    
                    <div class="w-px h-4 bg-line dark:bg-line-input mx-0.5"></div>

                    <!-- 排序组 -->
                    <button aria-label="上移分类" class="\${btnBase} text-muted-foreground hover:text-accent hover:bg-soft dark:text-muted-foreground dark:hover:bg-soft dark:hover:text-accent has-tooltip" data-tooltip="上移" data-action="move" data-dir="-1" data-category="\${escAttr(category)}">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"></path></svg>
                    </button>
                    <button aria-label="下移分类" class="\${btnBase} text-muted-foreground hover:text-accent hover:bg-soft dark:text-muted-foreground dark:hover:bg-soft dark:hover:text-accent has-tooltip" data-tooltip="下移" data-action="move" data-dir="1" data-category="\${escAttr(category)}">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                    <button aria-label="置顶分类" class="\${btnBase} text-muted-foreground hover:text-amber-600 hover:bg-amber-100 dark:text-muted-foreground dark:hover:bg-amber-900/30 dark:hover:text-amber-400 has-tooltip" data-tooltip="置顶" data-action="pin" data-category="\${escAttr(category)}">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3h14M18 13l-6-6l-6 6M12 7v14"></path></svg>
                    </button>

                    <div class="w-px h-4 bg-line dark:bg-line-input mx-0.5"></div>

                    <!-- 隐藏开关 -->
                    <div class="flex items-center justify-center w-8 h-8 has-tooltip cursor-pointer" data-tooltip="\${isHidden ? '显示分类' : '隐藏分类'}">
                        <label class="relative inline-flex items-center cursor-pointer">
                            <!-- 下面这一行增加了 DOM 属性更新逻辑 -->
                            <input type="checkbox" aria-label="显示/隐藏分类" data-action="toggleHidden" data-category="\${escAttr(category)}" \${isHidden ? 'checked' : ''} 
                                class="sr-only peer">
                            <div class="w-3.5 h-3.5 rounded-full border-2 border-line peer-focus:outline-none peer dark:border-line-input peer-checked:bg-accent peer-checked:border-accent transition-colors"></div>
                        </label>
                    </div>

                    <div class="w-px h-4 bg-line dark:bg-line-input mx-0.5"></div>

                    <!-- 删除 -->
                    <button aria-label="删除分类" class="\${btnBase} text-muted-foreground hover:text-red-600 hover:bg-red-100 dark:text-muted-foreground dark:hover:bg-red-900/30 dark:hover:text-red-400 has-tooltip" data-tooltip="删除分类" data-action="delete" data-category="\${escAttr(category)}">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                \`;
                titleContainer.appendChild(controls);
            }

            // 卡片网格
            const cardContainer = document.createElement('div');
            cardContainer.className = 'card-container relative';
            cardContainer.id = gridId(category); // 与 section.id 区分，避免同页面 id 重复

            section.appendChild(titleContainer);
            section.appendChild(cardContainer);
            return {section, cardContainer};
        }
    }
    // 分类标签拖拽排序：_catDragSort 防止重复绑定
    let categoryDragSuppressClick = false;
    function setupCategoryDragSort(container) {
        if (!container || container._catDragSort) return;
        container._catDragSort = true;

        let draggedButton = null;

        container.addEventListener('dragstart', (e) => {
            const btn = e.target.closest('.category-button');
            if (!btn || !isEditMode) { e.preventDefault(); return; }
            draggedButton = btn;
            btn.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
            // Firefox 要求 setData 才会启动拖拽
            try { e.dataTransfer.setData('text/plain', btn.dataset.target || ''); } catch (_) {}
        });

        container.addEventListener('dragover', (e) => {
            if (!isEditMode || !draggedButton) return;
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            const target = e.target.closest('.category-button');
            container.querySelectorAll('.category-button.drag-over').forEach(el => {
                if (el !== target) el.classList.remove('drag-over');
            });
            if (!target || target === draggedButton) return;
            target.classList.add('drag-over');
            const rect = target.getBoundingClientRect();
            if (e.clientY < rect.top + rect.height / 2) {
                container.insertBefore(draggedButton, target);
            } else {
                container.insertBefore(draggedButton, target.nextSibling);
            }
        });

        container.addEventListener('drop', async (e) => {
            if (!isEditMode) return;
            e.preventDefault();
            if (!draggedButton) return;
            draggedButton = null;
            // 抑制拖拽后可能误触的分类跳转（部分浏览器 drop 后仍派发 click），超时自动复位
            categoryDragSuppressClick = true;
            setTimeout(() => { categoryDragSuppressClick = false; }, 150);
            await commitCategoryOrder(container);
        });

        container.addEventListener('dragend', () => {
            container.querySelectorAll('.category-button').forEach(el => {
                el.classList.remove('dragging', 'drag-over');
            });
            if (draggedButton) renderSort();
            draggedButton = null;
        });
    }

    // 分类排序弹层只调整书签分类顺序，一级菜单顺序由菜单编辑器单独保存。
    async function commitCategoryOrder(container) {
        const domOrder = [...container.querySelectorAll('.category-button')].map(b => b.dataset.target);
        const allKeys = Object.keys(categories);
        if (domOrder.length !== allKeys.length || new Set(domOrder).size !== allKeys.length ||
            domOrder.some(name => !Object.hasOwn(categories, name))) {
            renderSort();
            return;
        }
        if (domOrder.every((key, i) => key === allKeys[i])) return;
        await saveCategoryOrder(domOrder);
    }

    async function saveCategoryOrder(order) {
        const next = Object.fromEntries(order.map(name => [name, categories[name]]));
        if (await saveCategories('保存分类顺序', next)) renderCategories();
        else if (ui.sort) renderSort();
    }

    function updateUIState() {
        ui.loggedIn = isLoggedIn;
        ui.editing = isEditMode;
        document.body.classList.toggle('edit-mode', isEditMode);
        document.getElementById('add-category-container').classList.toggle('hidden', !isEditMode);
        if (!isEditMode) {
            ui.editor = null;
            ui.bookmark = null;
            ui.categoryDraft = null;
            ui.sort = false;
            editingBookmark = null;
        }
    }

    function loadSections() {
        clearSearchInput();
        renderCategories();
    }

    const imgApi = typeof window.__ICON_API_DIRECT__ === 'string' ? window.__ICON_API_DIRECT__ : '';
    const iconCache = new Map();
    const iconFailed = new Set();

    function proxyIconUrl(key, value) {
        // Makers CLI 1.6.18 会把含 http 的相对请求误当作绝对 URL。额外编码 h，服务端仍只解码一次。
        return '/api/icon?' + key + '=' + encodeURIComponent(value).replace(/http/g, '%68ttp');
    }

    // 给登录和书签读取留出同源连接，尚未开始的图标随视口变化出队。
    const waitingIcons = new Set();
    let activeProxyIcons = 0;
    function startProxyIcons() {
        for (const node of waitingIcons) {
            if (activeProxyIcons >= 4) break;
            waitingIcons.delete(node);
            iconObserver?.unobserve(node);
            if (iconObserver && !node.isConnected) continue;
            activeProxyIcons++;
            node.loadIcon(() => {
                activeProxyIcons--;
                startProxyIcons();
            });
        }
    }

    const iconObserver = typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(entries => {
            for (const {target, isIntersecting} of entries) {
                if (!isIntersecting) waitingIcons.delete(target);
                else if (target.proxyIcon) waitingIcons.add(target);
                else {
                    iconObserver.unobserve(target);
                    target.loadIcon();
                }
            }
            startProxyIcons();
        }, {rootMargin: '320px 0px'})
        : null;

    function observeIcon(node, src, loadIcon) {
        node.proxyIcon = src.startsWith('/api/icon?');
        node.loadIcon = loadIcon;
        if (iconObserver) iconObserver.observe(node);
        else if (node.proxyIcon) {
            waitingIcons.add(node);
            startProxyIcons();
        } else loadIcon();
    }

    function createIconFallback(refEl) {
        const box = document.createElement('div');
        box.className = refEl.className
            .replace('opacity-0', 'opacity-100')
            .replace('object-contain', '') + ' text-black dark:text-muted-foreground';
        box.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" style="display:block;width:100%;height:100%"><path fill="currentColor" d="M62 32C62 15.432 48.568 2 32 2C15.861 2 2.703 14.746 2.031 30.72c-.008.196-.01.395-.014.592c-.005.23-.017.458-.017.688v.101C2 48.614 15.432 62 32 62s30-13.386 30-29.899l-.002-.049zM37.99 59.351c-.525-.285-1.029-.752-1.234-1.388c-.371-1.152-.084-2.046.342-3.086c.34-.833-.117-1.795.109-2.667c.441-1.697.973-3.536.809-5.359c-.102-1.119-.35-1.17-1.178-1.816c-.873-.685-.873-1.654-1.457-2.52c-.529-.787.895-3.777.498-3.959c-.445-.205-1.457.063-1.777-.362c-.344-.458-.584-.999-1.057-1.354c-.305-.229-1.654-.995-2.014-.941c-1.813.271-3.777-1.497-4.934-2.65c-.797-.791-1.129-1.678-1.713-2.593c-.494-.775-1.242-.842-1.609-1.803c-.385-1.004-.156-2.29-.273-3.346c-.127-1.135-.691-1.497-1.396-2.365c-1.508-1.863-2.063-4.643-4.924-4.643c-1.537 0-1.428 3.348-2.666 2.899c-1.4-.507-3.566 1.891-3.535 1.568c.164-1.674 1.883-2.488 2.051-2.987c.549-1.638-2.453-1.246-2.068-2.612c.188-.672 2.098-1.161 1.703-1.562c-.119-.122-1.58-1.147-1.508-1.198c.271-.19 1.449.412 1.193-.37c-.086-.26-.225-.499-.357-.74a28 28 0 0 1 1.92-1.975c1.014-.083 2.066-.02 2.447.054c2.416.476 3.256 1.699 5.672.794c1.162-.434 5.445.319 6.059 1.537c.334.666 1.578-.403 2.063-.475c.52-.078 1.695.723 2.053.232c.943-1.291-.604-1.827 1.223-.833c1.225.667 3.619-2.266 2.861 1.181c-.547 2.485-2.557 2.54-4.031 4.159c-1.451 1.594 2.871 2.028 2.982 3.468c.32 4.146 2.531-.338 1.939-1.812c-1.145-2.855 1.303-2.071 2.289-.257c.547 1.007.963.159 1.633-.192c.543-.283.688 1.25.805 1.517c.385.887 1.65 1.152 1.436 2.294c-.238 1.259-1.133.881-2.008 1.094c-.977.237.158 1.059.016 1.359c-.154.328-1.332.464-1.646.65c-.924.544-.359 1.605-1.082 2.175c-.496.392-.996.137-1.092.871c-.113.865-1.707 1.143-1.5 1.97c.057.227.516 1.923.227 2.013c-.133.043-1.184-1.475-1.471-1.627c-.568-.301-3.15-.055-3.482 1.654c-.215 1.105 1.563 2.85 2.016 1.328c.561-1.873.828 1.091.693 1.207c.268.234 1.836-.385 1.371.7c-.197.459.193 1.656.889 1.287c.291-.154 1.041.31 1.172.061a2.14 2.14 0 0 1 .742-.692c.701-.41 1.75-.025 2.518.02c.469.027 4.313 2.124 4.334 2.545c.084 1.575 2.99 1.37 3.436 1.933c1.199 1.526.83.751-.045 2.706c-.441.984-.057 2.191-1.125 2.904c-.514.342-1.141.171-1.598.655c-.412.437-.25.959-.5 1.464c-.301.601-4.346 4.236-4.613 5.115c-.133.441-1.34.825-.322 1.248c.592.174-1.311 1.973-.396 2.718c.223.181.369.334.479.471c-.457.122-.91.233-1.369.333M35.594 4.237c-.039.145.02.316.271.483c.566.375-.162 1.208-.943.671c-.779-.537-2.531.241-2.41.644c.119.403.66.563 1.496.242c.834-.322 1.178.048 1.318.43c.096.259 0 .403-.027.752c-.025.349-.996.107-1.803.162c-.809.054-1.67-.162-1.645-.619c.027-.456-.861-1.289-1.391-1.637c-.529-.348.232-1.1.934-.537c.699.564.727-.107 1.535-.321c.459-.122.275-.305.119-.479q1.29.047 2.546.209m3.517 8.869c.605.164 1.656.929 1.656 1.291c0 .363-.477.817-.688.765c-1.523-.371-2.807-1.874-3.514-2.697c-1.234-1.435-1.156-.205-3.111-.826c-.5-.16-1.293-1.711-.768-2.476s1.131-.886 1.615-.683c.484.2 1.898-.645 2.223.362c.322 1.007 1.211 2.292 2.02 2.636c.81.342-.04 1.464.567 1.628m.485 4.673c.242.483-1.455-.564-1.859-1.047c-.402-.482-1.01-1.571-.523-2.054c.484-.482 1.57 1.005 2.141 1.33c1.129.645-.001 1.289.241 1.771m-8.594-7.315c.117-.161.365.242.586.645s-.084.971-.586.885c-.502-.084-.281-1.136 0-1.53m0-4.052s.473 1.154 0 .966s-.496-.671 0-.966m.096 3.65c-.135-.321-.166-1.64.162-2.04c.484-.59 1.266.564.74 1.02c-.525.457-.768 1.343-.902 1.02m-6.077 1.415c-.879-.063-.898-.823-1.02-1.226s-.85.765-1.586 0s.172-1.771.01-2.376c-.162-.604 1.736 0 2.02 0s1.051 1.248 1.252 1.227c.203-.02 1.293.987 1.293.584c0-.402.166-1.088.93-1.168c1.172-.121.121 1.289.08 1.838c-.039.549.891 1.504 1.232 1.907c.344.403-.867.686-1.07.443c-.201-.242-.727 0-1.172.322c-.443.322-1.656-.443-2.221-.685c-.566-.241 1.131-.804.252-.866m3.141-6.354c.781.269 1.225.51 1.609 0c.371-.492.654 1.073.385 1.502c-.27.431-.781.324-.863 0c-.08-.32-1.912-1.771-1.131-1.502m1.131 4.859c-.268-.35-.295-.752 0-1.047c.297-.295.201-.644.729-.751c.26-.054.295.348.295.724s.324.859 0 1.448c-.323.589-.754-.026-1.024-.374m2.205-5.969c-.012.074-.061.118-.184.106a.6.6 0 0 1-.236-.095q.21-.008.42-.011M25.389 5.15c.619 0 .539.418 1.051.719c.512.3.242-1.552.592-.854c.35.697 1.389 1.664.889 1.851c-.43.163-2.234.859-2.396.739s-.377-.63-.809-.739c-.432-.107-.889-1.127-1.186-1.1c-.113.01-.123-.184-.049-.442a28 28 0 0 1 1.572-.455c.058.158.146.281.336.281m13.519 30.025c-.645.666-1.756-.464-2.523-.424s-1.152-.765-1.818-.684c-.668.079.182-.847 1.111-.362c.927.483 3.756.925 3.23 1.47m12.93-22.934c-.188.24-.402.408-.607.585c-.605.524-1.736.484-1.898.846s-.566 1.489-1.98 1.494s-1.01 2.131-1.131 2.738s-.443 1.325-.848.801s-.566-.323-1.816-1.853s-.77-2.375-.365-2.818c.404-.442.566-1.49 0-1.329s-.889-.202-.768-.703s.727-.867 0-1.402s-.324-2.445-.889-4.189c-.566-1.745-1.334-.51-2.586-.443s-1.455-.873-.889-1.303a27.95 27.95 0 0 1 13.777 7.576"/></svg>';
        return box;
    }

    // HTML 属性转义：防止用户数据中的引号破坏模板属性（配合 data-* 委托使用）
    function escAttr(v) {
        return String(v).replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
    }

    // 把用户分类名转成合法且稳定的 DOM id，避免把任意用户数据拼进 id
    function slugId(v) {
        const s = String(v).trim().replace(/[^A-Za-z0-9\u4e00-\u9fa5_-]+/g, '-').replace(/^-+|-+$/g, '');
        return (s || 'cat') + '-' + Math.abs([...String(v)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0));
    }
    // 分类容器和按钮使用同一套稳定的 DOM id。
    function gridId(category) { return 'grid-' + slugId(category); }
    function sectionId(category) { return 'sec-' + slugId(category); }

    // 只放行 http/https，其余返回 null（拦截 javascript:/data: 等）
    function safeUrl(raw) {
        try {
            const u = new URL(String(raw), location.href);
            if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
            return u.toString();
        } catch (e) { return null; }
    }

    function createCard(link) {
        if (link.isPrivate && !isLoggedIn) return null;
        const target = safeUrl(link.url);
        const card = document.createElement(isEditMode || !target ? 'div' : 'a');
        card.className = 'bookmark group select-none';
        card.bookmark = link;
        if (isEditMode) {
            card.draggable = true;
            card.classList.add('card', 'cursor-move');
        } else if (target) {
            card.href = target;
            card.target = '_blank';
            card.rel = 'noopener noreferrer';
        }
        card.dataset.isPrivate = !!link.isPrivate;
        card.dataset.url = link.url;
        card.searchText = [link.name,link.url,link.tips].join(' ').toLowerCase();

        const iconWrap = document.createElement('div');
        iconWrap.className = 'bookmark-icon';

        const spinner = document.createElement('span');
        spinner.className = 'absolute inset-0 flex items-center justify-center pointer-events-none';
        spinner.innerHTML = '<span class="block icon-spinner rounded-full animate-spin" style="width:60%;height:60%;aspect-ratio:1/1;"></span>';

        const icon = document.createElement('img');
        icon.alt = '';
        icon.setAttribute('decoding', 'async');
        icon.draggable = false;
        icon.className = 'bookmark-image opacity-0';

        let resolvedSrc;
        if (link.icon && link.icon.startsWith('http')) {
            // 自定义图标同样经由同源代理，避免第三方 Cookie、证书报错和跨域隐私问题。
            resolvedSrc = proxyIconUrl('src', link.icon);
        } else if (iconCache.has(link.url)) {
            resolvedSrc = iconCache.get(link.url);
        } else {
            resolvedSrc = imgApi ? imgApi + encodeURIComponent(link.url) : proxyIconUrl('url', link.url);
            iconCache.set(link.url, resolvedSrc);
        }
        if (iconFailed.has(resolvedSrc)) {
            iconWrap.appendChild(createIconFallback(icon));
        } else {
            iconWrap.appendChild(icon);
            observeIcon(iconWrap, resolvedSrc, release => {
                iconWrap.appendChild(spinner);
                const timer = setTimeout(() => finish(false), 8000);
                function finish(loaded) {
                    clearTimeout(timer);
                    icon.onload = icon.onerror = null;
                    spinner.remove();
                    if (loaded) {
                        icon.classList.add('opacity-100');
                        icon.classList.remove('opacity-0');
                    } else {
                        iconFailed.add(resolvedSrc);
                        icon.removeAttribute('src');
                        icon.replaceWith(createIconFallback(icon));
                    }
                    release?.();
                }
                icon.onload = () => finish(true);
                icon.onerror = () => finish(false);
                icon.src = resolvedSrc;
            });
        }
        
        const meta = document.createElement('div');
        meta.className = 'bookmark-meta';
        const title = document.createElement('div');
        title.className = 'card-title';
        title.textContent = link.name;
        const desc = document.createElement('div');
        desc.className = 'card-tip';
        desc.textContent = link.tips || (target ? new URL(target).hostname : '');
        const statusTag = document.createElement('span');
        statusTag.className = 'card-status-tag';
        statusTag.setAttribute('data-for', link.url);
        meta.append(title, desc, statusTag);
        card.append(iconWrap, meta);
        const prevResult = latencyResults[siteKey(link.url)];
        if (prevResult === 'checking') {
            renderStatus(card, 'checking');
        } else if (prevResult) {
            renderStatus(card, prevResult);
        }

        if (isEditMode) {
            const select = document.createElement('input');
            select.type = 'checkbox';
            select.className = 'bookmark-select';
            select.setAttribute('aria-label', '选择书签 ' + link.name);
            card.appendChild(select);

            const actionWrapper = document.createElement('div');
            actionWrapper.className = 'bookmark-actions';
            const menuBtn = document.createElement('button');
            menuBtn.className = 'bookmark-menu';
            menuBtn.setAttribute('aria-label','管理 ' + link.name);
            menuBtn.setAttribute('aria-controls', 'card-menu');
            menuBtn.setAttribute('aria-expanded', 'false');
            menuBtn.innerHTML = '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>';
            actionWrapper.appendChild(menuBtn);
            card.appendChild(actionWrapper);
        }

        if (!isEditMode) {
            card.classList.add('has-tooltip');
            card.setAttribute('data-tooltip', [link.name, link.tips || desc.textContent].filter(Boolean).join(' · '));
        }

        return card;
    }

    // 卡片级事件委托：drag/touch 只在容器上绑定一次，监听器数量与卡片数解耦
    function setupCardDelegation(container) {
        if (!container || container._cardDelegation) return;
        container._cardDelegation = true;

        container.addEventListener('dragstart', (e) => {
            const card = e.target.closest('.card');
            if (!card) return;
            dragStart.call(card, e);
        });
        container.addEventListener('dragover', (e) => {
            if (!isEditMode || !e.target.closest('.card-container')) return;
            dragOver(e);
        });
        container.addEventListener('dragend', (e) => {
            const card = e.target.closest('.card');
            if (card) card.classList.remove('dragging');
            if (draggedCard) restoreCardPosition(draggedCard, initialDragState);
            draggedCard = null;
        });
        container.addEventListener('drop', drop);
        container.addEventListener('touchstart', (e) => {
            const card = e.target.closest('.card');
            if (!card || e.target.closest('input, .bookmark-actions')) return;
            touchStart(e);
        }, { passive: false });

        // 书签与分类标题栏的操作按钮共用事件委托。
        container.addEventListener('click', (e) => {
            const menuButton = e.target.closest('.bookmark-menu');
            if (menuButton) return toggleCardMenu(menuButton);
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            const action = btn.dataset.action;
            const category = btn.dataset.category;
            if (action === 'move') {
                moveCategory(category, Number(btn.dataset.dir) || 0);
            } else if (action === 'edit') {
                editCategory(category);
            } else if (action === 'pin') {
                moveCategory(category, 'top');
            } else if (action === 'delete') {
                deleteCategory(category);
            }
        });
        container.addEventListener('change', (e) => {
            const input = e.target.closest('[data-action="toggleHidden"]');
            if (!input) return;
            const isHidden = input.checked;
            input.checked = !!categories[input.dataset.category].isHidden;
            toggleCategoryHidden(input.dataset.category, isHidden);
        });
    }
    
    function renderCategoryGrid(category) {
        const grid = document.getElementById(gridId(category));
        const cat = categories[category];
        if (!grid || !cat) return;

        const cardsFragment = document.createDocumentFragment();
        cat.links.forEach(link => {
            const card = createCard(link);
            if (card) cardsFragment.appendChild(card);
        });

        Array.from(grid.children).forEach(child => {
            if (!child.classList.contains('add-card-placeholder')) child.remove();
        });

        const placeholder = grid.querySelector('.add-card-placeholder');
        if (placeholder) {
            grid.insertBefore(cardsFragment, placeholder);
        } else {
            grid.appendChild(cardsFragment);
        }
    }

    async function saveBookmark(draft) {
        if (!isEditMode || !ui.bookmark) return;
        const form = ui.bookmark;
        const name = draft.name.trim();
        const address = draft.url.trim();
        if (!name) return showEditError('BAD_NAME');
        if (!address) return showEditError('BAD_URL');

        const suggestion = suggestHttps(address);
        if (!suggestion && !/^https?:\\/\\/[^/\\\\]/i.test(address)) return showEditError('URL_SCHEME');
        const link = {...editingBookmark, ...draft, name, url: suggestion || address};
        const changes = bookmarkChanges(editingBookmark, link);
        if (!changes) return showEditError('BAD_LINK_CATEGORY');
        const {next, source} = changes;
        const check = NavUI.validateImport({categories: next});
        if (!check.ok) return showEditError(check.reason);

        if (suggestion) {
            const accepted = await customConfirm('是否补全为 ' + suggestion + ' 并保存？', '补全 HTTPS 地址', {
                confirmButtonText: '补全并保存', cancelButtonText: '返回修改',
            });
            if (ui.bookmark !== form) return;
            if (!accepted) return showEditError('URL_SCHEME');
            form.url = suggestion;
        }
        if (!await validateEdit() || ui.bookmark !== form) return;
        if (!await saveCategories('保存书签', next)) return;
        ui.bookmark = null;
        editingBookmark = null;
        if (source && source !== link.category) renderCategoryGrid(source);
        renderCategoryGrid(link.category);
        renderCategoryButtons();
    }

    // 包括被搜索隐藏的卡片，拖拽取消或保存失败时用原来的相邻节点复位。
    function getCardState(card) {
        const section = card.closest('.section');
        const index = Array.from(section.querySelectorAll('.card')).indexOf(card);
        return {category: section.dataset.category, index, parent: card.parentElement, before: card.nextSibling};
    }

    function restoreCardPosition(card, start) {
        if (start.parent.isConnected) start.parent.insertBefore(card, start.before);
    }

    // --- 拖拽（电脑端） ---
    let draggedCard = null;
    function dragStart(e) {
        if (!isEditMode) { e.preventDefault(); return; }
        draggedCard = this;
        this.classList.add('dragging');
        e.dataTransfer.effectAllowed = "move";
        initialDragState = getCardState(this);
    }
    function dragOver(e) {
        if (!isEditMode) return;
        e.preventDefault();
        const target = e.target.closest('.card');
        if (draggedCard && target && target !== draggedCard) {
            const container = target.parentElement;
            const rect = target.getBoundingClientRect();
            if (e.clientX < rect.left + rect.width / 2) {
                container.insertBefore(draggedCard, target);
            } else {
                container.insertBefore(draggedCard, target.nextSibling);
            }
        }
    }
    async function drop(e) {
        if (!isEditMode) return;
        e.preventDefault();
        if (draggedCard) {
            const card = draggedCard;
            draggedCard = null;
            await saveCardOrder(card, initialDragState);
        }
    }

    // 移动端拖拽
    let mobileDragTimer = null;
    let isMobileDragging = false;
    let mobilePlaceholder = null; 
    let mobileClone = null;       
    let mobileTouchOffset = { x: 0, y: 0 }; 
    let rafId = null;             
    let lastTouchX = 0;
    let lastTouchY = 0;
    let lastSwapTime = 0;         
    let activeContainer = null;
    let cloneWidth = 0;
    let cloneHeight = 0;

    function touchStart(e) {
        if (!isEditMode) return;
        if (e.touches.length > 1) return; 

        const card = e.target.closest('.card');
        if (!card) return;

        const touch = e.touches[0];
        const startX = touch.clientX;
        const startY = touch.clientY;

        if (mobileDragTimer) clearTimeout(mobileDragTimer);

        mobileDragTimer = setTimeout(() => {
            isMobileDragging = true;
            mobilePlaceholder = card;
            activeContainer = mobilePlaceholder.parentElement;
            
            initialDragState = getCardState(mobilePlaceholder);

            const rect = mobilePlaceholder.getBoundingClientRect();
            cloneWidth = rect.width;
            cloneHeight = rect.height;

            mobileTouchOffset.x = startX - rect.left;
            mobileTouchOffset.y = startY - rect.top;
            
            lastTouchX = startX;
            lastTouchY = startY;

            mobileClone = mobilePlaceholder.cloneNode(true);
            
            Object.assign(mobileClone.style, {
                position: 'fixed',
                left: rect.left + 'px',
                top: rect.top + 'px',
                width: rect.width + 'px',
                height: rect.height + 'px',
                zIndex: '9999',
                opacity: '0.95',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)', 
                transform: 'scale(1.05)', 
                transition: 'none'
            });
            mobileClone.classList.add('card-clone-dragging');
            mobileClone.classList.remove('group', 'hover:-translate-y-1', 'transition-all', 'duration-300');
            document.body.appendChild(mobileClone);

            // 占位符样式
            mobilePlaceholder.style.opacity = '0.3';
            mobilePlaceholder.classList.add('border-dashed', 'border-2', 'border-accent');

            if (navigator.vibrate) navigator.vibrate(50);
            
            updatePosition();
        }, 500);

        document.addEventListener('touchmove', handleTouchMove, { passive: false });
        document.addEventListener('touchend', handleTouchEnd);
        document.addEventListener('touchcancel', handleTouchEnd);

        function updatePosition() {
            if (!isMobileDragging || !mobileClone) return;
            
            const x = lastTouchX - mobileTouchOffset.x;
            const y = lastTouchY - mobileTouchOffset.y;
            
            mobileClone.style.left = x + 'px';
            mobileClone.style.top = y + 'px';
            
            rafId = requestAnimationFrame(updatePosition);
        }

        function handleTouchMove(moveEvent) {
            const moveTouch = moveEvent.touches[0];

            if (!isMobileDragging) {
                const diffX = moveTouch.clientX - startX;
                const diffY = moveTouch.clientY - startY;
                const distance = Math.sqrt(diffX * diffX + diffY * diffY);

                if (distance > 10) {
                    clearTimeout(mobileDragTimer);
                    mobileDragTimer = null;
                }
                
                return;
            }

            if (isMobileDragging) {
                moveEvent.preventDefault(); 
                
                lastTouchX = moveTouch.clientX;
                lastTouchY = moveTouch.clientY;

                const now = Date.now();
                if (now - lastSwapTime > 30) { 
                    detectSort(moveTouch.clientX, moveTouch.clientY);
                }
            }
        }

        function detectSort(fingerX, fingerY) {
            let elementBelow = document.elementFromPoint(fingerX, fingerY);
            if (!elementBelow) return;

            let targetCard = elementBelow.closest('.card') || elementBelow.closest('.add-card-placeholder');
            let targetContainer = targetCard ? targetCard.parentElement : elementBelow.closest('.card-container');
            
            if (!targetContainer) return;

            if (activeContainer !== targetContainer) {
                activeContainer = targetContainer;
                const placeholderBtn = activeContainer.querySelector('.add-card-placeholder');
                if (placeholderBtn) {
                    activeContainer.insertBefore(mobilePlaceholder, placeholderBtn);
                } else {
                    activeContainer.appendChild(mobilePlaceholder);
                }
                lastSwapTime = Date.now();
                return;
            }

            const containerRect = activeContainer.getBoundingClientRect();
            
            const cloneViewportCenterX = lastTouchX - mobileTouchOffset.x + (cloneWidth / 2);
            const cloneViewportCenterY = lastTouchY - mobileTouchOffset.y + (cloneHeight / 2);

            const cloneRelX = cloneViewportCenterX - containerRect.left + activeContainer.scrollLeft;
            const cloneRelY = cloneViewportCenterY - containerRect.top + activeContainer.scrollTop;

            const siblings = Array.from(activeContainer.children).filter(c => 
                (c.classList.contains('card') || c.classList.contains('add-card-placeholder')) && c !== mobilePlaceholder
            );

            if (siblings.length === 0) return;

            let closestElement = null;
            let minDistance = Infinity;

            for (const child of siblings) {
                const childCenterX = child.offsetLeft + child.offsetWidth / 2;
                const childCenterY = child.offsetTop + child.offsetHeight / 2;
                
                const dist = Math.hypot(cloneRelX - childCenterX, cloneRelY - childCenterY);
                
                if (dist < minDistance) {
                    minDistance = dist;
                    closestElement = child;
                }
            }

            if (closestElement) {
                const positionsBefore = new Map();
                const allChildren = Array.from(activeContainer.children).filter(el => 
                    el.classList.contains('card') || el.classList.contains('add-card-placeholder')
                );
                allChildren.forEach(el => positionsBefore.set(el, el.getBoundingClientRect()));

                const placeholderIndex = allChildren.indexOf(mobilePlaceholder);
                const targetIndex = allChildren.indexOf(closestElement);

                if (targetIndex > placeholderIndex) {
                    activeContainer.insertBefore(mobilePlaceholder, closestElement.nextSibling);
                } else {
                    activeContainer.insertBefore(mobilePlaceholder, closestElement);
                }
                
                animateFlip(activeContainer, positionsBefore);
                
                lastSwapTime = Date.now();
                if(navigator.vibrate) navigator.vibrate(10);
            }
        }

        function animateFlip(container, positionsBefore) {
            const siblings = Array.from(container.children);
            siblings.forEach(el => {
                if (el === mobilePlaceholder) return;
                
                const rectAfter = el.getBoundingClientRect();
                const rectBefore = positionsBefore.get(el);

                if (rectBefore && (rectBefore.left !== rectAfter.left || rectBefore.top !== rectAfter.top)) {
                    const dx = rectBefore.left - rectAfter.left;
                    const dy = rectBefore.top - rectAfter.top;

                    el.style.transition = 'none';
                    el.style.transform = \`translate(\${dx}px, \${dy}px)\`;
                    el.offsetHeight; 
                    el.style.transition = 'transform 0.2s cubic-bezier(0.2, 0, 0.2, 1)';
                    el.style.transform = '';

                    setTimeout(() => {
                        if (el.style.transform === '') {
                            el.style.transition = '';
                        }
                    }, 200);
                }
            });
        }

        function handleTouchEnd(event) {
            if (mobileDragTimer) {
                clearTimeout(mobileDragTimer);
                mobileDragTimer = null;
            }
            if (rafId) cancelAnimationFrame(rafId);
            
            if (isMobileDragging) {
                // 离场动画
                if (mobileClone && mobilePlaceholder) {
                    const rect = mobilePlaceholder.getBoundingClientRect();
                    mobileClone.style.transition = 'all 0.2s ease-out';
                    mobileClone.style.left = rect.left + 'px';
                    mobileClone.style.top = rect.top + 'px';
                    mobileClone.style.opacity = '0';

                    const clone = mobileClone, card = mobilePlaceholder;
                    if (event.type === 'touchcancel') restoreCardPosition(card, initialDragState);
                    else saveCardOrder(card, initialDragState);
                    setTimeout(() => {
                        clone.remove();
                        card.style.opacity = '';
                        card.classList.remove('border-dashed', 'border-2', 'border-accent');
                        if (mobilePlaceholder === card) mobilePlaceholder = null;
                        if (mobileClone === clone) mobileClone = null;
                    }, 200);
                } else {
                    if (mobileClone) mobileClone.remove();
                    if (mobilePlaceholder) mobilePlaceholder.style.opacity = '';
                }

                document.body.style.overflow = '';
            }
            
            isMobileDragging = false;
            cleanupListeners();
        }

        function cleanupListeners() {
            document.removeEventListener('touchmove', handleTouchMove);
            document.removeEventListener('touchend', handleTouchEnd);
            document.removeEventListener('touchcancel', handleTouchEnd);
        }
    }

    async function saveCardOrder(card, start) {
        if (!isEditMode || !card.isConnected) return;
        const {category, index} = getCardState(card);
        if (category === start.category && index === start.index) return;
        const link = {...card.bookmark, category};
        const changes = bookmarkChanges(card.bookmark, link, index);
        if (!changes || !await saveCategories('保存排序', changes.next)) {
            restoreCardPosition(card, start);
            return;
        }
        card.bookmark = link;
        filterBookmarks();
    }

    function applyTheme(isDark) {
        window.isDarkTheme = isDark;
        document.documentElement.classList.toggle('dark', isDark);
        if (typeof window.__getThemeData === 'function') {
            window.__applyThemeVars(window.__getThemeData(), isDark);
        }
        lakeScene.themeChanged();
        if (ui.theme.open) refreshThemeUI();
    }

    /* ===== 主题皮肤 ===== */
    // 内置推荐主题库：preview 色值仅用于卡片渲染（零网络），应用时经 fetchTheme 拉取全量 cssVars
    const BUILTIN_THEMES = [
        { id: 'default', name: '默认配色', tags: ['清爽绿'], preview: { light: { background: '#ffffff', foreground: '#334155', primary: '#16a34a', secondary: '#f1f5f9', accent: '#4ade80' }, dark: { background: 'var(--el-bg-color)', foreground: '#e2e8f0', primary: '#4ade80', secondary: 'var(--el-fill-color)', accent: '#22c55e' } }, builtin: true },
        { id: 'claude', name: 'Claude', tags: ['暖色'], preview: { light: { background: '#faf9f5', foreground: '#4a4540', primary: '#d97757', secondary: '#ece9e2', accent: '#e9e5dc' }, dark: { background: '#262624', foreground: '#d4cfc4', primary: '#cd6e4e', secondary: '#3d3c38', accent: '#33322e' } } },
        { id: 'amethyst-haze', name: 'Amethyst Haze', tags: ['优雅紫'], preview: { light: { background: '#f5f3f8', foreground: '#4a4160', primary: '#7c5fa8', secondary: '#cbbde0', accent: '#d8a2b8' }, dark: { background: '#251f33', foreground: '#e7e2f1', primary: '#9d82c4', secondary: '#4a4160', accent: '#b0748f' } } },
        { id: 'catppuccin', name: 'Catppuccin', tags: ['柔和'], preview: { light: { background: '#eff1f5', foreground: '#4c4f69', primary: '#7287fd', secondary: '#ccd0da', accent: '#f9b8c4' }, dark: { background: '#303446', foreground: '#c6d0f5', primary: '#a6d189', secondary: '#414559', accent: '#f2d5cf' } } },
        { id: 'kodama-grove', name: 'Kodama Grove', tags: ['自然绿'], preview: { light: { background: '#f4f7f2', foreground: '#3a4a3a', primary: '#4a7c59', secondary: '#dfe8dd', accent: '#8fbf9f' }, dark: { background: '#1f2a22', foreground: '#dce8dc', primary: '#7fb98b', secondary: '#34453a', accent: '#5d8f6f' } } },
        { id: 'quantum-rose', name: 'Quantum Rose', tags: ['玫粉'], preview: { light: { background: '#fdf2f5', foreground: '#5a3a45', primary: '#e2559a', secondary: '#f6dbe4', accent: '#f2a4c4' }, dark: { background: '#2a1c24', foreground: '#f5ddea', primary: '#e87ea8', secondary: '#4a3340', accent: '#c25a86' } } },
        { id: 'elegant-luxury', name: 'Elegant Luxury', tags: ['沉稳'], preview: { light: { background: '#f8f6f2', foreground: '#3c3830', primary: '#b08968', secondary: '#e9e2d6', accent: '#c9b69a' }, dark: { background: '#211c18', foreground: '#e8e0d4', primary: '#cba47f', secondary: '#3a322a', accent: '#a58160' } } },
        { id: 'neo-brutalism', name: 'Neo Brutalism', tags: ['高饱和'], preview: { light: { background: '#fff8e7', foreground: '#1a1a1a', primary: '#f04b3c', secondary: '#ffd23f', accent: '#5ac8fa' }, dark: { background: '#1a1a1a', foreground: '#fff8e7', primary: '#ff6b5e', secondary: '#ffd23f', accent: '#5ac8fa' } } },
        { id: 'graphite', name: 'Graphite', tags: ['极简灰'], preview: { light: { background: '#f5f5f5', foreground: '#333333', primary: '#71717a', secondary: '#e4e4e7', accent: '#a1a1aa' }, dark: { background: '#18181b', foreground: '#d4d4d8', primary: '#a1a1aa', secondary: '#27272a', accent: '#71717a' } } }
    ];

    function getThemeMeta(key, fallback) {
        const v = localStorage.getItem(key);
        return v === null ? fallback : v;
    }
    function getThemeName() { return getThemeMeta('themeName', null); }
    function getThemeKind() { return getThemeMeta('themeKind', window.__getThemeData() ? 'custom' : 'default'); }
    function isInternalThemeSource(s) {
        if (!s) return false;
        return s.indexOf('tweakcn:') === 0 || s.indexOf('json:') === 0 || s === 'file';
    }
    function safeSetItem(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { console.warn('localStorage 写入失败:', k, e); return false; } }
    function safeRemoveItem(k) { try { localStorage.removeItem(k); return true; } catch (e) { console.warn('localStorage 移除失败:', k, e); return false; } }

    // 快照当前主题（回退用）
    function snapshotCurrentTheme() {
        return {
            themeData: window.__getThemeData(),
            themeSource: getThemeMeta('themeSource', null),
            themeName: getThemeName(),
            themeKind: getThemeKind()
        };
    }
    function saveLastSnapshot(from) {
        try { localStorage.setItem('lastTheme', JSON.stringify(from)); } catch (e) { /* 忽略 */ }
    }
    function getLastSnapshot() {
        try { return JSON.parse(localStorage.getItem('lastTheme') || 'null'); } catch (e) { return null; }
    }
    function lastSnapshotExists() { return !!getLastSnapshot(); }

    function themeStatusLabel(kind, name) {
        switch (kind) {
            case 'builtin': return name || '内置主题';
            case 'ai': return 'AI · ' + (name || '生成主题');
            case 'custom': return name ? '自定义主题（' + name + '）' : '自定义主题';
            default: return '默认配色';
        }
    }

    function renderThemeStatusBar() {
        const bar = document.getElementById('theme-status-bar');
        if (!bar) return;
        const data = window.__getThemeData();
        const kind = getThemeKind();
        const name = getThemeName();
        const isDark = document.documentElement.classList.contains('dark');
        const label = themeStatusLabel(kind, name);
        const guideMap = {
            default: '选一个喜欢的卡片即可换肤，点击后立刻生效。',
            builtin: '点其他卡片可一键切换；不满意可回退上一套。',
            custom: '点其他卡片可一键切换；不满意可回退上一套。',
            ai: '点其他卡片可一键切换；不满意可回退上一套。'
        };
        const guide = document.getElementById('theme-guide');
        if (guide) guide.textContent = guideMap[kind] || guideMap.default;
        // 取色块：内置主题用 preview 里的对应色；否则用默认绿系
        let swatches = ['#16a34a', '#f1f5f9', '#4ade80'];
        const b = kind === 'default' ? null : BUILTIN_THEMES.find(t => t.name === name);
        if (data && b) {
            const p = b.preview[isDark ? 'dark' : 'light'];
            swatches = [p.primary, p.secondary, p.accent];
        }
        bar.innerHTML =
            '<div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-3 px-4 rounded-[var(--radius-xl)] bg-muted dark:bg-muted">' +
              '<div class="flex items-center gap-2 min-w-0">' +
                '<span class="shrink-0 flex gap-1">' +
                  swatches.map(c => '<span class="inline-block w-3.5 h-3.5 rounded-full border" style="background:' + esc(c) + ';border-color:rgba(128,128,128,0.35)"></span>').join('') +
                '</span>' +
                '<span class="truncate text-sm font-medium text-base-foreground">' + esc('当前：' + label) + '</span>' +
              '</div>' +
              '<span class="flex items-center gap-2 shrink-0 basis-full md:basis-auto max-w-full">' +
                (isLoggedIn && _themePushFailed ? '<button onclick="retryThemePush()" title="主题推送到云端失败，点击立即重试" class="px-2.5 py-1.5 rounded-[var(--radius-xl)] text-xs font-medium text-amber-600 dark:text-amber-400 hover:bg-secondary transition-colors shrink-0">未同步 · 重试</button>' : '') +
                (lastSnapshotExists() ? '<button onclick="restoreLastTheme()" class="px-2.5 py-1.5 rounded-[var(--radius-xl)] text-xs font-medium text-muted-foreground hover:bg-secondary dark:hover:bg-[color-mix(in_oklab,var(--muted)_40%,transparent)] transition-colors">回退上一套</button>' : '') +
                '<button onclick="resetCustomTheme()" class="px-2.5 py-1.5 rounded-[var(--radius-xl)] text-xs font-medium text-muted-foreground hover:bg-secondary dark:hover:bg-[color-mix(in_oklab,var(--muted)_40%,transparent)] transition-colors">恢复默认</button>' +
              '</span>' +
            '</div>';
        renderThemeKindToggle();
    }
    function renderThemeKindToggle() {
        const el = document.getElementById('theme-kind-toggle');
        if (el) el.textContent = '跟随「' + (document.documentElement.classList.contains('dark') ? '深色' : '浅色') + '」模式';
    }

    function themeCardHTML(t) {
        const isDark = document.documentElement.classList.contains('dark');
        const p = t.preview[isDark ? 'dark' : 'light'];
        const data = window.__getThemeData();
        const kind = getThemeKind();
        const isActive = (t.id === 'default') ? !data : (kind === 'builtin' && getThemeName() === t.name);
        const borderColor = isActive ? p.primary : 'rgba(128,128,128,0.25)';
        return '<button type="button" data-theme-id="' + esc(t.id) + '" data-theme-name="' + esc(t.name) + '" ' +
            'class="theme-card w-full text-left rounded-2xl px-3 py-2.5 border transition-all duration-150 hover:translate-y-[-2px] hover:shadow-lg ' + (isActive ? 'theme-card-active' : '') + '" ' +
            'style="background:' + esc(p.background) + ';border-color:' + esc(borderColor) + ';color:' + esc(p.foreground) + (isActive ? ';--ring-color:' + esc(p.primary) : '') + '">' +
            '<div class="flex items-center justify-between gap-2 mb-2">' +
              '<div class="flex gap-1 shrink-0">' +
                '<span class="inline-block w-3 h-3 rounded-sm border" style="background:' + esc(p.primary) + ';border-color:rgba(128,128,128,0.35)"></span>' +
                '<span class="inline-block w-3 h-3 rounded-sm border" style="background:' + esc(p.secondary) + ';border-color:rgba(128,128,128,0.35)"></span>' +
                '<span class="inline-block w-3 h-3 rounded-sm border" style="background:' + esc(p.accent) + ';border-color:rgba(128,128,128,0.35)"></span>' +
              '</div>' +
              '<span class="text-[10px] opacity-70 truncate">' + esc(t.tags.join(' · ')) + '</span>' +
            '</div>' +
            '<div class="flex items-center justify-between gap-2">' +
              '<div class="text-sm font-semibold truncate min-w-0">' + esc(t.name) + '</div>' +
              (isActive ? '<span class="shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded-full" style="background:' + esc(p.primary) + ';color:' + esc(p.background) + '">使用中</span>' : '') +
            '</div>' +
            '</button>';
    }

    let activeThemeLoadP = null;
    function renderThemeGrid() {
        const grid = document.getElementById('theme-grid');
        if (!grid) return;
        grid.innerHTML = BUILTIN_THEMES.map(themeCardHTML).join('');
        grid.querySelectorAll('.theme-card').forEach(c => {
            c.addEventListener('click', onThemeCardClick);
        });
    }

    async function onThemeCardClick(e) {
        const card = e.currentTarget;
        if (activeThemeLoadP) return;
        const id = card.dataset.themeId;
        const name = card.dataset.themeName;
        if (id === 'default') { applyDefaultTheme(); return; }
        await applyBuiltinById(id, name);
    }
    async function applyBuiltinById(id, name) {
        saveLastSnapshot(snapshotCurrentTheme());
        setCardLoading(true, name);
        try {
            const t = await fetchTheme(id);
            if (!t) throw new Error('主题数据为空');
            const themeLayer = t.theme || {};
            const tLight = Object.assign({}, themeLayer, t.light || {});
            const tDark = Object.assign({}, themeLayer, t.dark || t.light || {});
            cacheTheme(id, t);
            const meta = BUILTIN_THEMES.find(b => b.id === id);
            applyThemeData({ data: { light: tLight, dark: tDark, theme: themeLayer, fonts: t.fonts || themeLayer.fonts || null }, name: meta ? meta.name : name, kind: 'builtin', source: 'tweakcn:' + id });
        } catch (err) {
            safeRemoveItem('lastTheme'); // 失败不保留快照，原主题不变
            setThemeError('获取失败：' + err.message + '，已保留原主题');
        } finally {
            if (activeThemeLoadP) setCardLoading(false);
        }
    }

    function restoreSiteDefaultTheme() {
        safeRemoveItem('themeData');
        safeRemoveItem('themeSource');
        safeRemoveItem('themeName');
        safeRemoveItem('themeKind');
        safeSetItem('themeUpdatedAt', String(Date.now()));
        safeSetItem('themePersonal', isLoggedIn ? '0' : '1');
        window.__applyThemeVars(null, document.documentElement.classList.contains('dark'));
        ui.theme.source = '';
        setCardLoading(false);
        refreshThemeUI();
    }
    function applyDefaultTheme() {
        if (!window.__getThemeData() && !getThemeName()) { refreshThemeUI(); return; }
        saveLastSnapshot(snapshotCurrentTheme());
        restoreSiteDefaultTheme();
        scheduleThemeSync();
    }

    function applyThemeData({ data, name, kind, source }) {
        if (name != null) safeSetItem('themeName', name); else safeRemoveItem('themeName');
        safeSetItem('themeKind', kind || 'custom');
        safeSetItem('themeData', JSON.stringify(data));
        if (source != null) safeSetItem('themeSource', source); else safeRemoveItem('themeSource');
        safeSetItem('themeUpdatedAt', String(Date.now()));
        safeSetItem('themePersonal', '1'); 
        window.__applyThemeVars(data, document.documentElement.classList.contains('dark'));
        setCardLoading(false);
        refreshThemeUI();
        scheduleThemeSync();
    }

    function collectLocalTheme() {
        return {
            themeData: window.__getThemeData() || null,
            name: getThemeName() || '',
            kind: getThemeMeta('themeKind', '') || '',
            source: getThemeMeta('themeSource', '') || '',
        };
    }
    let _themeSyncTimer = null;
    let _themePushFailed = false; 
    function scheduleThemeSync() {
        if (!isLoggedIn) return;
        clearTimeout(_themeSyncTimer);
        _themeSyncTimer = setTimeout(pushThemeToKv, 800);
    }

    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden' && isLoggedIn && _themeSyncTimer) {
            clearTimeout(_themeSyncTimer);
            _themeSyncTimer = null;
            try {
                fetchWithAuth('/api/saveTheme', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(collectLocalTheme()),
                    keepalive: true,
                }).catch(function () { });
            } catch (e) { /* 忽略 */ }
        }
    });

    function retryThemePush() { pushThemeToKv(); }
    async function pushThemeToKv() {
        if (!isLoggedIn) return;
        _themeSyncTimer = null;
        let ok = false;
        try {
            const res = await fetchWithAuth('/api/saveTheme', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(collectLocalTheme()),
            });
            if (res.ok) {
                const j = await res.json();
                if (j && j.updatedAt) {
                    safeSetItem('themeUpdatedAt', String(j.updatedAt));
                    safeSetItem('themePersonal', '0');
                    ok = true;
                }
            }
        } catch (e) { /* 网络异常：本地已生效，标记失败等待重试 */ }
        if (_themePushFailed !== ok) {
            _themePushFailed = !ok;
            renderThemeStatusBar();
        }
    }

    async function pullThemeFromKv() {
        if (!isLoggedIn) return;
        try {
            const res = await fetchWithAuth('/api/getTheme');
            if (!res.ok) return;
            const j = await res.json();
            const remote = j && j.theme;
            if (!remote || remote.updatedAt == null) return; // 从未同步过：保留本地
            const local = Number(localStorage.getItem('themeUpdatedAt') || 0);
            if (remote.updatedAt <= local) return; // 本地更新或相同：不回退
            // 应用远端
            if (remote.themeData) {
                safeSetItem('themeData', JSON.stringify(remote.themeData));
                if (remote.name) safeSetItem('themeName', remote.name); else safeRemoveItem('themeName');
                safeSetItem('themeKind', remote.kind || 'custom');
                if (remote.source) safeSetItem('themeSource', remote.source); else safeRemoveItem('themeSource');
                window.__applyThemeVars(remote.themeData, document.documentElement.classList.contains('dark'));
            } else {
                safeRemoveItem('themeData');
                safeRemoveItem('themeName');
                safeRemoveItem('themeKind');
                safeRemoveItem('themeSource');
                window.__applyThemeVars(null, document.documentElement.classList.contains('dark'));
            }
            safeSetItem('themeUpdatedAt', String(remote.updatedAt));
            safeSetItem('themePersonal', '0');
            if (typeof refreshThemeUI === 'function') refreshThemeUI();
        } catch (e) { /* 网络异常忽略 */ }
    }


    function restoreLastTheme() {
        const last = getLastSnapshot();
        if (!last) return;
        const current = snapshotCurrentTheme();
        saveLastSnapshot(current);
        setCardLoading(false);
        if (last.themeData) {
            applyThemeData({ data: last.themeData, name: last.themeName, kind: last.themeKind || 'custom', source: last.themeSource });
        } else {
            restoreSiteDefaultTheme();
            scheduleThemeSync();
        }
        const src = getThemeMeta('themeSource', '');
        ui.theme.source = isInternalThemeSource(src) ? '' : src;
    }

    // —— 主题缓存 ——
    function getCacheKey(id) { return 'themeCache:' + id; }
    function cacheTheme(id, t) {
        try {
            const keys = [];
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k && k.indexOf('themeCache:') === 0) keys.push(k);
            }
            if (keys.length >= 8) { const oldest = keys[0]; if (oldest) localStorage.removeItem(oldest); } // 超限时任删一条缓存防膨胀（key 顺序不保证严格按写入时间）
            localStorage.setItem(getCacheKey(id), JSON.stringify(t));
        } catch (e) { /* 忽略 */ }
    }
    function getCachedTheme(id) {
        try { return JSON.parse(localStorage.getItem(getCacheKey(id)) || 'null'); } catch (e) { return null; }
    }

    // —— 加载/错误状态控制 ——
    function setCardLoading(on, name) {
        document.querySelectorAll('.theme-card').forEach(c => c.classList.toggle('theme-card-disabled', !!on));
        activeThemeLoadP = on ? true : null;
        if (on) {
            const bar = document.getElementById('theme-status-bar');
            const txt = bar && bar.querySelector('span.truncate');
            if (txt) txt.textContent = '正在应用' + (name ? ' ' + name : '') + '…';
        } else {
            renderThemeStatusBar();
            renderThemeGrid();
        }
    }
    function setThemeError(msg) {
        const bar = document.getElementById('theme-status-bar');
        if (bar) {
            bar.innerHTML = '<div class="flex items-center justify-between gap-3 py-3 px-4 rounded-[var(--radius-xl)] bg-muted dark:bg-muted">' +
                '<span class="text-sm text-red-500">' + esc(msg) + '</span>' +
                '<button onclick="closeThemeDialog()" class="px-2.5 py-1.5 rounded-[var(--radius-xl)] text-xs font-medium text-accent hover:bg-secondary transition-colors shrink-0">确定</button>' +
                '</div>';
        }
    }
    function refreshThemeUI() {
        renderThemeStatusBar();
        renderThemeGrid();
    }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

    function themeStatus(msg, isError) {
        const el = document.getElementById('theme-status');
        if (!el) return;
        if (!msg) { el.textContent = ''; el.classList.add('hidden'); return; }
        el.textContent = msg;
        el.style.color = isError ? '#ef4444' : 'var(--muted-foreground)';
        el.classList.remove('hidden');
    }
    function openThemeDialog() {
        const saved = getThemeMeta('themeSource', '');
        ui.theme.source = isInternalThemeSource(saved) ? '' : saved;
        ui.theme.open = true;
        themeStatus('', false);
    }
    function closeThemeDialog() {
        ui.theme.open = false;
    }

    // —— 自定义主题 JSON 导出 / 导入 ——
    const THEME_JSON_MAX = 256 * 1024; // 导入内容体积上限（文本与文件同标准）

    function setThemeJsonStatus(elId, msg, isError) {
        const el = document.getElementById(elId);
        if (!el) return;
        if (!msg) { el.classList.add('hidden'); return; }
        el.textContent = msg;
        el.style.color = isError ? '#ef4444' : 'var(--muted-foreground)';
        el.classList.remove('hidden');
    }

    function buildThemeExportJson() {
        const data = window.__getThemeData();
        if (!data) return null;
        const kind = getThemeKind();
        return JSON.stringify({
            type: 'cfile-theme',
            version: 1,
            name: getThemeName() || '自定义主题',
            kind: kind === 'builtin' ? 'builtin' : 'custom',
            data: data,
            exportedAt: Date.now()
        }, null, 2);
    }

    function openThemeExportDialog() {
        let json = null;
        try { json = buildThemeExportJson(); } catch (e) { /* 数据损坏按无主题处理 */ }
        if (!json) { setThemeJsonStatus('theme-json-entry-status', '当前是默认主题，暂无可导出的自定义主题', true); return; }
        setThemeJsonStatus('theme-json-entry-status', '', false);
        ui.theme.output = json;
        setThemeJsonStatus('theme-export-status', '', false);
        ui.theme.exporting = true;
    }

    function copyThemeJson() {
        const ta = document.getElementById('theme-export-text');
        const done = () => setThemeJsonStatus('theme-export-status', '已复制到剪贴板。', false);
        const fallback = () => {
            try { ta.removeAttribute('readonly'); ta.select(); document.execCommand('copy'); ta.setAttribute('readonly', ''); } catch (e) { /* 忽略 */ }
            setThemeJsonStatus('theme-export-status', '剪贴板不可用，已选中文本，可按 Ctrl/Cmd+C 手动复制。', true);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(ta.value).then(done, fallback);
        } else { fallback(); }
    }

    function downloadThemeJson() {
        const ta = document.getElementById('theme-export-text');
        if (!ta.value) { setThemeJsonStatus('theme-export-status', '没有可下载的内容', true); return; }
        try {
            let name = 'theme';
            try { name = (JSON.parse(ta.value).name || 'theme'); } catch (e) { /* 用默认名 */ }
            // 文件名清洗：去控制字符与非法文件名字符
            const _nm = String(name), _bad = [47, 92, 58, 42, 63, 34, 60, 62, 124];
            let _out = '';
            for (let _i = 0; _i < _nm.length; _i++) {
                const _c = _nm.charCodeAt(_i);
                if (_c < 32 || _c === 127 || _bad.indexOf(_c) >= 0) continue;
                _out += _nm[_i];
            }
            const safeName = _out.slice(0, 40) || 'theme';
            const blob = new Blob([ta.value], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = safeName + '_' + new Date().toISOString().split('T')[0] + '.json';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            setThemeJsonStatus('theme-export-status', '已下载：' + a.download, false);
        } catch (e) {
            setThemeJsonStatus('theme-export-status', '导出失败', true);
        }
    }

    // 导入子弹窗：两步确认状态机（0=待校验 1=等待覆盖确认）
    let _themeImportReady = null;

    function resetThemeImportStage() {
        ui.theme.ready = false;
        _themeImportReady = null;
        setThemeJsonStatus('theme-import-status', '', false);
    }

    function openThemeImportDialog() {
        resetThemeImportStage();
        setThemeJsonStatus('theme-import-status', '', false);
        setThemeJsonStatus('theme-json-entry-status', '', false);
        ui.theme.importing = true;
    }
    function closeThemeImportDialog() {
        resetThemeImportStage();
        ui.theme.importing = false;
    }

    function pickThemeFile() {
        const fi = document.getElementById('theme-import-file');
        if (!fi) return;
        fi.value = '';
        fi.onchange = (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            if (file.size > THEME_JSON_MAX) {
                setThemeJsonStatus('theme-import-status', '文件过大（上限 256KB），请检查文件', true);
                return;
            }
            const reader = new FileReader();
            reader.onload = (ev) => {
                try {
                    ui.theme.input = String(ev.target.result || '');
                    resetThemeImportStage();
                    setThemeJsonStatus('theme-import-status', '文件已读取，请点击「应用」完成导入。', false);
                } catch (err) {
                    setThemeJsonStatus('theme-import-status', '文件读取异常', true);
                }
            };
            reader.onerror = () => setThemeJsonStatus('theme-import-status', '文件读取失败，请重试', true);
            reader.readAsText(file);
        };
        fi.click();
    }

    function applyThemeJsonFlow() {
        if (ui.theme.ready && _themeImportReady) {
            const ready = _themeImportReady;
            resetThemeImportStage();
            try {
                saveLastSnapshot(snapshotCurrentTheme());
                applyThemeData({ data: ready.data, name: ready.name || '导入主题', kind: 'custom', source: 'json:' + (ready.name || 'import') });
                closeThemeImportDialog();
                setThemeJsonStatus('theme-json-entry-status', '主题导入成功（已保存，可点「回退上一套」撤销）。', false);
            } catch (e) {
                setThemeJsonStatus('theme-import-status', '应用主题失败：' + e.message, true);
            }
            return;
        }
        const text = ui.theme.input.trim();
        if (!text) { setThemeJsonStatus('theme-import-status', '请先粘贴 JSON 或选择文件', true); return; }
        if (text.length > THEME_JSON_MAX) { setThemeJsonStatus('theme-import-status', '内容过大（上限 256KB）', true); return; }
        let parsed;
        try {
            parsed = JSON.parse(text);
        } catch (e) {
            setThemeJsonStatus('theme-import-status', 'JSON 格式无效，请检查内容', true);
            return;
        }
        let result;
        try {
            result = window.__sanitizeThemeData(parsed);
        } catch (e) {
            setThemeJsonStatus('theme-import-status', '主题数据校验失败', true);
            return;
        }
        if (!result || !result.data) {
            setThemeJsonStatus('theme-import-status', '文件中没有有效的主题变量（需包含 light 或 dark 色值）', true);
            return;
        }
        _themeImportReady = result;
        ui.theme.ready = true;
        setThemeJsonStatus('theme-import-status', '校验通过（共 ' + result.validCount + ' 个变量）。再次点击将覆盖当前主题。', false);
    }

    function extractThemeId(url) {
        const s = String(url || '').trim();
        if (!s) return null;
        const parts = s.split(/[?#]/)[0].split('/');
        const idx = parts.lastIndexOf('themes');
        const cand = idx >= 0 && parts[idx + 1] ? parts[idx + 1] : (parts.length === 1 ? parts[0] : '');
        const bare = (cand || '').trim();
        return /^[A-Za-z0-9_-]+$/.test(bare) ? bare : null;
    }

    async function fetchWithTimeout(url, ms) {
        const ctrl = new AbortController();
        const timer = setTimeout(function () { ctrl.abort(); }, ms || 8000);
        try {
            return await fetch(url, { signal: ctrl.signal });
        } finally {
            clearTimeout(timer);
        }
    }
    async function fetchTheme(id) {
        const cached = getCachedTheme(id);
        if (cached) return cached;
        const endpoints = ['/api/theme-proxy?id=' + encodeURIComponent(id),
                           'https://tweakcn.com/r/themes/' + encodeURIComponent(id)];
        for (const ep of endpoints) {
            try {
                const res = await fetchWithTimeout(ep);
                if (!res.ok) continue;
                const data = await res.json();
                const cssVars = data && data.cssVars;
                if (!cssVars) continue;
                const t = (cssVars.light || cssVars.dark) ? cssVars : (cssVars.theme || null);
                if (t) { if (data.name && !t.name) t.name = data.name; return t; }
            } catch (e) { /* 尝试下一个 */ }
        }
        throw new Error('无法获取主题，请检查链接或网络');
    }
    async function applyCustomTheme() {
        if (activeThemeLoadP) return;
        const url = ui.theme.source.trim();
        const id = extractThemeId(url);
        themeStatus('正在加载主题...', false);
        if (!id) { themeStatus('链接无效，请提供 tweakcn 主题链接', true); return; }
        saveLastSnapshot(snapshotCurrentTheme());
        try {
            const t = await fetchTheme(id);
            const themeLayer = t.theme || {};
            const tLight = Object.assign({}, themeLayer, t.light || {});
            const tDark = Object.assign({}, themeLayer, t.dark || t.light || {});
            const themeData = { light: tLight, dark: tDark, theme: themeLayer, fonts: t.fonts || themeLayer.fonts || null };
            if (!Object.keys(themeData.light).length) throw new Error('主题数据为空');
            const builtin = BUILTIN_THEMES.find(b => b.id === id);
            cacheTheme(id, t);
            applyThemeData({ data: themeData, name: builtin ? builtin.name : (t.name || id), kind: builtin ? 'builtin' : 'custom', source: url });
            themeStatus('主题应用成功（已保存）。', false);
        } catch (e) {
            safeRemoveItem('lastTheme');
            themeStatus('主题应用失败：' + e.message + '，已保留原主题', true);
        }
    }
    function resetCustomTheme() {
        if (!window.__getThemeData() && !getThemeName()) { refreshThemeUI(); return; }
        saveLastSnapshot(snapshotCurrentTheme());
        restoreSiteDefaultTheme();
        themeStatus('已恢复默认配色。', false);
        scheduleThemeSync();
    }

    function scrollToTop() {
        window.scrollTo({ top: 0, behavior: motionReduced ? 'instant' : 'smooth' });
    }
    
    // 认证和模式
    async function toggleEditMode() {
        if (!isLoggedIn) {
            toggleLogin();
            return;
        }
        if (!ui.canWriteLinks) return;

        isEditMode = !isEditMode;
        if (isEditMode && document.body.classList.contains('sidebar-collapsed')) {
            collapseSidebar(false);
        }
        updateUIState();
        loadSections();
        lakeScene.refreshGlass();
    }
    
    async function toggleLogin() {
        if (!isLoggedIn) ui.login = true;
        else if (await customConfirm('确定退出登录吗？')) logout();
    }

    function showAddDialog(category) {
        editingBookmark = null;
        ui.editError = null;
        ui.editingBookmark = false;
        ui.bookmark = {name: '', url: '', tips: '', icon: '', category, isPrivate: false};
    }

    function showEditDialog(link) {
        editingBookmark = link;
        ui.editError = null;
        ui.editingBookmark = true;
        const category = link.category || Object.keys(categories).find(key => categories[key].links.includes(link));
        ui.bookmark = {
            name: link.name, url: link.url, tips: link.tips || '', icon: link.icon || '',
            category: category || '', isPrivate: !!link.isPrivate,
        };
    }

    // 超时覆盖响应正文。仅用于登录、会话校验和读取，不中断保存或导入。
    function authRequestSignal() {
        return AbortSignal.timeout(12000);
    }

    async function submitLogin(pwd) {
        if (!pwd) return;
        const signal = authRequestSignal();
        try {
            const res = await fetch('/api/login', {
                method: 'POST', signal,
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({password: pwd})
            });
            const data = await res.json();
            if (res.ok && data.valid && data.token) {
                localStorage.setItem('authToken', data.token);
            } else {
                if (res.status === 429 && data.locked) customAlert('登录尝试次数过多，请稍后再试。');
                else if (res.status === 403 && data.valid === false && !data.error) customAlert('密码错误');
                else customAlert('登录服务暂时不可用，请稍后重试。');
                return;
            }
        } catch (error) {
            customAlert(signal.aborted ? '登录请求超时，请重试。' : '登录失败，请检查网络后重试。');
            return;
        }
        isLoggedIn = true;
        ui.login = false;
        const loaded = await loadLinks();
        pullThemeFromKv();
        if (loaded) NavUI.success('登录成功');
    }

    // 单飞刷新锁 —— 并发 401 只触发一次 /api/refreshToken
    let _refreshing = null;
    async function refreshOnce() {
        if (_refreshing) return _refreshing;
        _refreshing = (async () => {
            const r = await fetch('/api/refreshToken', {
                method: 'POST', credentials: 'include', signal: authRequestSignal(),
            });
            if (r.status === 400 || r.status === 401 || r.status === 403) return null;
            if (!r.ok) throw new Error('Session refresh unavailable');
            const data = await r.json();
            if (!data?.accessToken) throw new Error('Missing access token');
            return data.accessToken;
        })();
        try { return await _refreshing; }
        finally { _refreshing = null; }
    }

    async function fetchWithAuth(url, options = {}) {
        const requestId = linksRequest;
        const token = localStorage.getItem('authToken');
        const headers = { ...(options.headers || {}) };
        // 无 token 时不拼 Authorization: null
        if (token) headers.Authorization = token;
        options.headers = headers;

        const res = await fetch(url, options);
        if (res.status !== 401 || !token) return res;

        // 只有明确的凭证失效才清除登录态，网络中断时保留当前画面和重试能力。
        const fresh = await refreshOnce();
        if (!fresh) {
            localStorage.removeItem('authToken');
            await loadLinks();
            await customAlert('登录已过期，请重新登录');
            throw new Error('Unauthorized');
        }
        localStorage.setItem('authToken', fresh);
        headers.Authorization = fresh;
        // 等待续期时可能已发生读取故障或重新加载，不能重发旧页面的保存请求。
        if ((url === '/api/saveData' || url === '/api/importData') &&
            (requestId !== linksRequest || !ui.canWriteLinks)) throw new Error('Stale write');
        return fetch(url, options);
    };
    
    function setupTooltipDelegation() {
        const disableHover = matchMedia('(max-width: 768px), (hover: none)');

        // 触摸点击可能合成 mousemove，用指针类型区分触屏和鼠标。
        document.body.addEventListener('pointermove', (e) => {
            if (disableHover.matches || e.pointerType === 'touch') return;
            const text = e.target.closest('.has-tooltip')?.dataset.tooltip;
            if (text) showTooltip(e, text);
            else hideTooltip();
        });
        document.body.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'touch') hideTooltip();
        });
        disableHover.addEventListener('change', hideTooltip);
        window.addEventListener('scroll', hideTooltip, { passive: true });
    }

    function showTooltip(e, text) {
        const tooltip = document.getElementById('custom-tooltip');
        tooltip.textContent = text;
        tooltip.classList.remove('hidden');

        const offset = 12; 
        let left = e.clientX + offset;
        let top = e.clientY + offset;
        
        const tooltipRect = tooltip.getBoundingClientRect();
        
        if (left + tooltipRect.width > window.innerWidth) {
            left = e.clientX - tooltipRect.width - offset;
        }
        if (top + tooltipRect.height > window.innerHeight) {
            top = e.clientY - tooltipRect.height - offset;
        }
        
        tooltip.style.left = left + 'px';
        tooltip.style.top = top + 'px';
    }

    function hideTooltip() {
        const tooltip = document.getElementById('custom-tooltip');
        if (tooltip && !tooltip.classList.contains('hidden')) {
            tooltip.classList.add('hidden');
        }
    }
    
    async function validateTokenOrRedirect() {
        const valid = await validateToken();
        if (valid === null) {
            showLinksError('STORAGE_UNAVAILABLE');
            return false;
        }
        if(!valid) {
            logout();
            await customAlert('登录凭证已过期，请重新登录');
            return false;
        }
        return true;
    }
    
    async function validateToken() {
        const t = localStorage.getItem('authToken');
        if(!t) return false;
        try {
            const r = await fetchWithAuth('/api/validateToken', {signal: authRequestSignal()});
            if (r.status === 401 || r.status === 403) return false;
            return r.status === 200 ? true : null;
        } catch(e) { return e.message === 'Unauthorized' ? false : null; }
    }
    
    function logout() {
        // 登出同时通知服务端吊销世代并清除 HttpOnly refresh cookie
        clearLinksDraft();
        pauseLinkWrites();
        const t = localStorage.getItem('authToken');
        const clean = () => { localStorage.removeItem('authToken'); isLoggedIn = false; isEditMode = false; location.reload(); };
        fetch('/api/logout', {
            method: 'POST',
            credentials: 'include',
            headers: t ? { 'Authorization': t } : {}
        }).finally(clean);
    }
    
    // 解析 Chrome / Edge 导出的 Netscape 书签 HTML
    function parseBookmarks(html) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const categories = {};

        // 清洗书签标题:按分隔符(|、英文/中文冒号 : ：、两边带可选空格的 -/–/—)拆分
        function cleanTitle(title) {
            const raw = (title || '').trim();

            if (!raw) {
                return { name: '', tips: '' };
            }

            // 1. 判断是否以 http:// 或 https:// 开头（整体是 URL）
            if (/^https?:\\/\\//i.test(raw)) {
                try {
                    const urlObj = new URL(raw);
                    const name = (urlObj.hostname + urlObj.pathname).replace(/\\/$/, '');
                    return { name: name || raw, tips: raw };
                } catch (e) {
                    return { name: raw, tips: raw };
                }
            }

            // 2. 正常文本标题拆分
            const sep = /[|:：]|\\s+[-–—]\\s+/;

            const idx = raw.search(sep);
            if (idx === -1) {
                return { name: raw, tips: raw };
            }

            const name = raw.slice(0, idx).trim();
            const tips = raw.slice(idx).replace(/^[\\s|:：–—-]+/, '').trim();

            return {
                name: name || raw,
                tips: tips || raw
            };
        }

        function getLinks(dl) {
            const links = [];
            const dts = Array.from(dl.children).filter(e => e && e.tagName === 'DT');
            for (const dt of dts) {
                const a = dt.querySelector(':scope > a');
                if (!a) continue;
                const url = (a.getAttribute('href') || '').trim();
                if (!url) continue;
                if (/^(javascript:|vbscript:|data:|chrome:|edge:|about:|magnet:)/i.test(url)) continue;
                const clean = cleanTitle(a.textContent);
                links.push({ name: clean.name, url, tips: clean.tips, icon: '', category: null, isPrivate: false });
            }
            return links;
        }

        // 递归处理一个文件夹:子文件夹生成独立分类,当前文件夹的直接链接归入当前分类
        function processFolder(dl, catName) {
            const folderDts = Array.from(dl.children).filter(e => e && e.tagName === 'DT' && e.querySelector(':scope > dl'));
            for (const dt of folderDts) {
                const h3 = dt.querySelector(':scope > h3');
                const childDl = dt.querySelector(':scope > dl');
                const subName = h3 ? h3.textContent.trim() : '未分类';
                processFolder(childDl, subName);
            }
            const links = getLinks(dl);
            if (catName && links.length) {
                if (!categories[catName]) categories[catName] = { isHidden: false, links: [] };
                links.forEach(l => { l.category = catName; categories[catName].links.push(l); });
            }
        }

        const rootDl = doc.querySelector('dl');
        if (!rootDl) return null;

        const rootDts = Array.from(rootDl.children).filter(e => e && e.tagName === 'DT');
        for (const dt of rootDts) {
            const childDl = dt.querySelector(':scope > dl');
            const h3 = dt.querySelector(':scope > h3');
            if (childDl && h3) {
                processFolder(childDl, h3.textContent.trim());
            } else {
                const a = dt.querySelector(':scope > a');
                if (!a) continue;
                const url = (a.getAttribute('href') || '').trim();
                if (!url || /^(javascript:|vbscript:|data:|chrome:|edge:|about:|magnet:)/i.test(url)) continue;
                const clean = cleanTitle(a.textContent);
                if (!categories['未分类']) categories['未分类'] = { isHidden: false, links: [] };
                categories['未分类'].links.push({ name: clean.name, url, tips: clean.tips, icon: '', category: '未分类', isPrivate: false });
            }
        }

        return Object.keys(categories).length ? { categories } : null;
    }

    // 放在脚本末尾执行：defer 脚本执行时文档已可交互，但此时必须等全部顶层声明初始化完成。
    if (document.readyState === 'interactive' || document.readyState === 'complete') {
        initPublicPage();
    } else {
        document.addEventListener('readystatechange', initPublicPage, {once: true});
    }

    </script>
</body>
</html>
`;

// 主交互脚本随 HTML 一起返回会有几百 KB，改为按内容哈希单独缓存：首屏文档更小，重复访问直接命中长期缓存。
const APP_SCRIPT_OPEN = '<script id="nav-app">';
const APP_SCRIPT_CLOSE = '</script>';
const appScriptStart = HTML_CONTENT.indexOf(APP_SCRIPT_OPEN);
const appScriptEnd = HTML_CONTENT.indexOf(APP_SCRIPT_CLOSE, appScriptStart);
const clientScript = HTML_CONTENT.slice(appScriptStart + APP_SCRIPT_OPEN.length, appScriptEnd);
const clientScriptPath = '/api/nav-app-' + scriptHash(clientScript) + '.js';
const PAGE_CONTENT = HTML_CONTENT.slice(0, appScriptStart)
    + '<script defer src="' + clientScriptPath + '"></script>'
    + HTML_CONTENT.slice(appScriptEnd + APP_SCRIPT_CLOSE.length);

function scriptHash(text) {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
    return (hash >>> 0).toString(36);
}

// ===================== EdgeOne Makers 兼容层 =====================
// 说明：以下适配只在 EdgeOne 运行时生效，不改变原有业务逻辑。
// 1) 存储：入口初始化后挂载到 globalThis.__NAV_KV__；
//    同时兼容 KV 全局绑定和 env 注入，便于扩展其他存储后端。
function getKV(env) {
    if (globalThis.__NAV_KV__) return globalThis.__NAV_KV__;
    try {
        if (typeof CARD_ORDER !== 'undefined' && CARD_ORDER) return CARD_ORDER;
    } catch (e) { /* ignore */ }
    if (env && env['CARD_ORDER']) return env['CARD_ORDER'];
    const detail = globalThis.__NAV_KV_ERROR__ ? `：${globalThis.__NAV_KV_ERROR__}` : '：存储层未初始化（Blob 入口未注入 __NAV_KV__）';
    throw new Error('数据存储未初始化' + detail);
}

// 2) Cache：EdgeOne 注入 caches.default；缓存过期时 match 会抛 504，统一兜底。
function getEdgeCache() {
    try {
        if (typeof caches !== 'undefined' && caches && caches.default) return caches.default;
    } catch (e) { /* ignore */ }
    return null;
}
const EDGE_CACHE = getEdgeCache();

async function cacheMatch(key) {
    if (!EDGE_CACHE) return null;
    try { return (await EDGE_CACHE.match(key)) || null; }
    catch (e) { console.warn('cache match failed:', e && e.message); return null; }
}

function cachePut(key, res) {
    if (!EDGE_CACHE || !res) return Promise.resolve();
    try {
        if (res.status === 204 || res.status === 304) return Promise.resolve();
        // EdgeOne 对 Cache-Control: no-store 的响应会拒绝写入（413）；
        // 写入缓存前把不可缓存的头替换掉，返回给客户端的响应仍保留原头。
        const headers = {};
        res.headers.forEach((v, k) => {
            const lk = k.toLowerCase();
            if (lk === 'cache-control' || lk === 'content-encoding' || lk === 'content-length' || lk === 'transfer-encoding') return;
            headers[k] = v;
        });
        const cc = res.headers.get('cache-control') || '';
        headers['Cache-Control'] = /no-store|no-cache|private/i.test(cc)
            ? 'public, max-age=0, must-revalidate'
            : cc;
        const copy = new Response(res.body, { status: res.status, statusText: res.statusText, headers });
        return Promise.resolve(EDGE_CACHE.put(key, copy))
            .catch(e => console.warn('cache put failed:', e && e.message));
    } catch (e) {
        console.warn('cache put failed:', e && e.message);
        return Promise.resolve();
    }
}

function cacheDelete(key) {
    if (!EDGE_CACHE) return Promise.resolve();
    try { return Promise.resolve(EDGE_CACHE.delete(key)).catch(() => {}); }
    catch (e) { return Promise.resolve(); }
}

// 3) KV list：EdgeOne 返回 { keys, complete, cursor }，key 上没有 metadata，需要分页取全量。
async function kvListAll(kv, prefix, max = 1000) {
    const out = [];
    let cursor;
    for (;;) {
        const page = await kv.list({ prefix, limit: 256, cursor });
        const keys = (page && page.keys) || [];
        out.push(...keys);
        if (!page || page.complete || keys.length === 0 || out.length >= max) break;
        cursor = page.cursor;
        if (!cursor) break;
    }
    return out;
}

// 4) 客户端 IP：兼容 EO-Connecting-IP / request.eo / CF-Connecting-IP 等常见头。
function getClientIp(request) {
    try {
        if (request && request.__navClientIp) return request.__navClientIp;
        if (request && request.eo) {
            if (request.eo.clientIp) return request.eo.clientIp;
            if (request.eo.geo && request.eo.geo.clientIp) return request.eo.geo.clientIp;
        }
    } catch (e) { /* ignore */ }
    const h = request.headers;
    const xff = h.get('X-Forwarded-For') || '';
    return h.get('EO-Connecting-IP')
        || h.get('X-Real-IP')
        || (xff ? xff.split(',')[0].trim() : '')
        || h.get('CF-Connecting-IP')
        || 'unknown';
}

// 5) 备份时间戳：EdgeOne KV 不支持 metadata，单独存一个时间戳 key。
const BACKUP_TS_KEY = '__backup_ts__';

// 配置默认值
// 同一实例可以交错处理多个请求，读、写和备份的键只由当前请求决定。
function userKey(env) {
    return env.DEFAULT_USER || 'testUser';
}
let ICON_API = 'https://api.xinac.net/icon/?url=';
// 默认只用同源图标代理：第三方图标接口会在浏览器里产生第三方 Cookie、证书报错和多余连接。
let PREFER_ICON_API = false;

function resolveConfig(env) {
    if (env.ICON_API) ICON_API = env.ICON_API;
    if (env.PREFER_ICON_API !== undefined) PREFER_ICON_API = env.PREFER_ICON_API === 'true';
}

function base64UrlEncode(str) {
    return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlEncodeUint8(arr) {
    const str = String.fromCharCode(...arr);
    return base64UrlEncode(str);
}

function base64UrlDecode(str) {
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) str += '=';
    return atob(str);
}

async function createJWT(payload, secret) {
    const encoder = new TextEncoder();
    const header = { alg: 'HS256', typ: 'JWT' };
    const headerEncoded = base64UrlEncode(JSON.stringify(header));
    const payloadEncoded = base64UrlEncode(JSON.stringify(payload));
    const toSign = encoder.encode(`${headerEncoded}.${payloadEncoded}`);

    const key = await crypto.subtle.importKey(
        'raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
    );

    const signature = await crypto.subtle.sign('HMAC', key, toSign);
    const signatureEncoded = base64UrlEncodeUint8(new Uint8Array(signature));

    return `${headerEncoded}.${payloadEncoded}.${signatureEncoded}`;
}

async function validateJWT(token, secret) {
    try {
        const encoder = new TextEncoder();
        const parts = token.split('.');
        if (parts.length !== 3) return null;

        const [headerEncoded, payloadEncoded, signature] = parts;
        const data = encoder.encode(`${headerEncoded}.${payloadEncoded}`);

        const key = await crypto.subtle.importKey(
            'raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
        );

        const expectedSigBuffer = await crypto.subtle.sign('HMAC', key, data);
        const expectedSig = base64UrlEncodeUint8(new Uint8Array(expectedSigBuffer));

        if (!(await timingSafeStringEqual(signature, expectedSig))) return null;

        const payloadStr = base64UrlDecode(payloadEncoded);
        return JSON.parse(payloadStr);
    } catch (e) {
        return null;
    }
}

let _tseKey = null;
async function timingSafeStringEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string') return false;
    if (!_tseKey) {
        _tseKey = await crypto.subtle.importKey(
            'raw', new TextEncoder().encode('cfile-tse-fixed-key-v1'),
            { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
        );
    }
    const [ha, hb] = await Promise.all([
        crypto.subtle.sign('HMAC', _tseKey, new TextEncoder().encode(a)),
        crypto.subtle.sign('HMAC', _tseKey, new TextEncoder().encode(b)),
    ]);
    const ua = new Uint8Array(ha);
    const ub = new Uint8Array(hb);
    if (ua.length !== ub.length) return false;
    let diff = 0;
    for (let i = 0; i < ua.length; i++) diff |= ua[i] ^ ub[i];
    return diff === 0;
}

function parseCookie(cookieHeader) {
    const cookies = {};
    if (!cookieHeader) return cookies;
    cookieHeader.split(';').forEach(cookie => {
        const [name, value] = cookie.trim().split('=');
        cookies[name] = decodeURIComponent(value);
    });
    return cookies;
}

async function validateServerToken(authHeader, env) {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return { isValid: false, status: 401, response: { error: 'Unauthorized', message: '未登录' } };
    }
    const token = authHeader.slice(7);
    
    const payload = await validateJWT(token, env.JWT_SECRET);
    
    if (!payload) {
        return { isValid: false, status: 401, response: { error: 'Invalid', message: 'Token无效' } };
    }
    
    if (payload.exp < Math.floor(Date.now() / 1000)) {
        return { isValid: false, status: 401, response: { error: 'Expired', message: 'Token过期' } };
    }

    if (payload.type !== 'access') {
        return { isValid: false, status: 403, response: { error: 'Forbidden', message: '令牌类型错误' } };
    }

    const gen = await currentKeyGen(env);

    if (!payload.kid || payload.kid !== gen) {
        return { isValid: false, status: 401, response: { error: 'Revoked', message: '会话已失效，请重新登录' } };
    }

    return { isValid: true, payload };
}

let _genCache = { value: null, expireAt: 0 };
async function currentKeyGen(env) {
    const now = Date.now();
    if (_genCache.value !== null && _genCache.expireAt > now) return _genCache.value;
    let v = null;
    try { v = await getKV(env).get('__keygen__', 'text'); } catch (e) { console.warn('keygen read failed', e); }
    _genCache = { value: (v || '1'), expireAt: now + 60_000 };
    return _genCache.value;
}
async function bumpKeyGen(env) {
    try {
        const gen = String(Number((await currentKeyGen(env)) || '1') + 1);
        _genCache = { value: gen, expireAt: Date.now() + 60_000 };
        await getKV(env).put('__keygen__', gen);
        return gen;
    } catch (e) {
        console.warn('keygen bump failed', e);
        return null;
    }
}

// 兼容旧版的版本标记。当前读写以书签正文为准，标记写入失败也不会复用旧公开数据。
async function bumpRev(env, rev) {
    try { await getKV(env).put('__rev__', rev); }
    catch (e) { console.warn('rev bump failed', e); }
}

async function handleGetTheme(request, env) {
    const theme = await getPublishedTheme(env);
    return new Response(JSON.stringify({ ok: true, theme }), { status: 200, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' } });
}

function sanitizeThemeVars(v) {
    if (!v || typeof v !== 'object') return null;
    const out = {};
    let n = 0;
    for (const k in v) {
        if (typeof k !== 'string' || k.length > 40) continue;
        const val = v[k];
        if (typeof val !== 'string' || val.length === 0 || val.length > 64) continue;
        out[k] = val;
        if (++n > 200) break;
    }
    return Object.keys(out).length ? out : null;
}
function sanitizeThemeData(td) {
    if (!td || typeof td !== 'object') return null;
    const light = sanitizeThemeVars(td.light);
    const dark = sanitizeThemeVars(td.dark);
    if (!light && !dark) return null;
    const res = { light: light || dark, dark: dark || light };
    const theme = sanitizeThemeVars(td.theme);
    if (theme) res.theme = theme;
    if (typeof td.fonts === 'string') res.fonts = td.fonts.slice(0, 128);
    return res;
}
async function handleSaveTheme(request, env) {
    const v = await validateServerToken(request.headers.get('Authorization'), env);
    if (!v.isValid) return new Response(JSON.stringify(v.response), { status: v.status, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json' } });
    const body = await readJsonBody(request, 40 * 1024);
    if (!body.ok) return new Response(JSON.stringify({ error: body.reason }), { status: body.reason === 'TOO_LARGE' ? 413 : 400, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json' } });
    const b = body.data || {};

    let themeData = null;
    if (b.themeData != null) {
        themeData = sanitizeThemeData(b.themeData);
        if (!themeData) return new Response(JSON.stringify({ error: 'INVALID_THEME' }), { status: 422, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json' } });
    }
    const rec = {
        themeData,
        name: typeof b.name === 'string' ? b.name.slice(0, 80) : '',
        kind: ['builtin', 'custom', 'ai', 'default'].indexOf(b.kind) >= 0 ? b.kind : 'custom',
        source: typeof b.source === 'string' ? b.source.slice(0, 500) : '',
        updatedAt: Date.now(),
    };
    try {
        await getKV(env).put(userKey(env) + ':theme', JSON.stringify(rec));
    } catch (e) {
        return new Response(JSON.stringify({ error: 'KV_WRITE_FAILED' }), { status: 500, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json' } });
    }

    const oldRev = (_pubThemeMemo.value && _pubThemeMemo.value.updatedAt) || 0;
    try {
        const origin = new URL(request.url).origin;
        await Promise.all([
            cacheDelete(new Request(origin + '/?tr=' + oldRev, { method: 'GET' })),
            cacheDelete(new Request(origin + '/', { method: 'GET' })), // 清理旧版无 rev 的 key
        ]);
    } catch (e) { console.warn('theme cache purge failed', e); }
    _pubThemeMemo.expireAt = 0; // 失效 isolate 缓存，站长即时可见
    return new Response(JSON.stringify({ ok: true, updatedAt: rec.updatedAt }), { status: 200, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json' } });
}

// —— 发布主题注入 ——
const _pubThemeMemo = { value: null, expireAt: 0 };
async function getPublishedTheme(env) {
    const now = Date.now();
    if (_pubThemeMemo.expireAt > now) return _pubThemeMemo.value;
    let theme = null;
    try {
        const raw = await getKV(env).get(userKey(env) + ':theme');
        if (raw) theme = JSON.parse(raw);
    } catch (e) { theme = null; }
    _pubThemeMemo.value = theme;
    _pubThemeMemo.expireAt = now + 5000; 
    return theme;
}

function jsonForScript(obj) {
    return JSON.stringify(obj)
        .replace(/</g, '\\u003C')
        .replace(/>/g, '\\u003E')
        .replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
}
function themeToJsLiteral(theme) {
    if (!theme) return 'null';
    return jsonForScript({
        data: theme.themeData || null,
        name: theme.name || '',
        kind: theme.kind || '',
        source: theme.source || '',
        updatedAt: theme.updatedAt || 0,
    });
}
function buildHtml(theme, bootstrap) {
    let body = PAGE_CONTENT.split('"__NAV_PUBLISHED_THEME__"').join(themeToJsLiteral(theme));
    const iconDirect = PREFER_ICON_API ? (ICON_API || '') : '';
    body = body.split('"__NAV_ICON_DIRECT__"').join(jsonForScript(iconDirect));
    return body.split('"__NAV_BOOTSTRAP__"').join(jsonForScript(bootstrap));
}

async function htmlEtag(body) {
    const buf = await new Response(body).arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buf);
    return '"' + base64UrlEncodeUint8(new Uint8Array(digest)).slice(0, 32) + '"';
}

function normalizeCategories(categories) {
    for (const key in categories) {
        if (Array.isArray(categories[key])) {
            categories[key] = { isHidden: false, links: categories[key] };
        }
    }
    return categories;
}

async function readLinksKv(env) {
    let raw;
    try {
        raw = await getKV(env).get(userKey(env));
    } catch (e) {
        console.error('KV read failed:', e);
        return { error: 'STORAGE_UNAVAILABLE' };
    }
    // 仅存储明确返回键不存在时初始化。空字符串、坏 JSON 和缺失分类都不能当作新站点。
    if (raw == null) return { raw, data: { categories: {}, menus: defaultMenus, rev: 'empty' } };
    let data;
    try { data = JSON.parse(raw); }
    catch { return { error: 'DATA_CORRUPT' }; }
    const check = validateImport(data);
    if (!check.ok) return { error: 'DATA_CORRUPT' };
    // 旧站点无需迁移或在读取时回写。按同一份原文生成稳定版本，避免与单独读取的缓存键错配。
    let rev = data.rev;
    if (typeof rev !== 'string' || !/^[a-f0-9-]{36}$/.test(rev)) {
        const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
        rev = 'legacy-' + base64UrlEncodeUint8(new Uint8Array(hash));
    }
    return { raw, data: { categories: normalizeCategories(data.categories), menus: check.menus ?? defaultMenus, rev } };
}

function linksErrorStatus(error) {
    return error === 'STORAGE_UNAVAILABLE' ? 503 : 500;
}

function linksErrorResponse(error, request, env) {
    return Response.json({ error }, {
        status: linksErrorStatus(error),
        headers: { ...corsHeaders(request, env), 'Cache-Control': 'no-store' },
    });
}

// Blob 的 onlyIfNew 不提供互斥。每个请求先登记独立的键，强一致列举只看到自己
// 才能进入。后来者一定能看到尚未退出的写入者，即使它们运行在不同的云函数实例中。
async function isSoleWriter(kv, prefix, marker) {
    for (let attempt = 0; ; attempt++) {
        const { keys, complete } = await kv.list({ prefix });
        if (!complete || !keys.some(key => key.name === marker)) {
            throw new Error('无法确认书签写入标记');
        }
        if (keys.length === 1) return true;
        // 同时登记时只让一个请求等候其他请求退出，不能仅靠键的顺序抢占已有写入者。
        if (keys.some(key => key.name < marker) || attempt >= 3) return false;
        await new Promise(resolve => setTimeout(resolve, 30 * (attempt + 1)));
    }
}

async function commitLinks(request, env, ctx, { categories, menus }, importing = false) {
    const headers = { ...corsHeaders(request, env), 'Cache-Control': 'no-store' };
    const fail = (status, error, detail) => Response.json({ error, detail }, { status, headers });
    // 版本来自本次编辑所依据的完整读取。导入文件中的任何版本都不能代替它。
    const expected = request.headers.get('X-Nav-Rev');
    if (!expected || !/^[a-zA-Z0-9_-]{1,64}$/.test(expected)) return fail(428, 'REV_REQUIRED');

    const kv = getKV(env);
    const key = userKey(env);
    // 按数据键互斥。即使 PUT 已可读，SDK 仍可能在重试，下一版本也必须等待。
    const prefix = '__nav_write_' + key.length + '_' + key + '_';
    const marker = prefix + crypto.randomUUID();
    let uncertain = false;
    try {
        await kv.put(marker, String(Date.now()));
        if (!await isSoleWriter(kv, prefix, marker)) return fail(409, 'WRITE_BUSY');

        const { raw, data: current, error } = await readLinksKv(env);
        if (importing && error === 'STORAGE_UNAVAILABLE') return fail(500, 'BACKUP_FAILED', error);
        if (error) return linksErrorResponse(error, request, env);
        if (current.rev !== expected) return fail(409, 'REV_CONFLICT');

        const rev = crypto.randomUUID();
        const next = JSON.stringify({
            categories: categories === undefined ? current.categories : sanitizeCategories(categories),
            menus: menus ?? current.menus,
            rev,
        });
        if (importing && raw != null) {
            try { await writeBackup(env, raw); }
            catch (e) {
                console.error('Import backup failed:', e);
                return fail(500, 'BACKUP_FAILED');
            }
        }
        try {
            await kv.put(key, next);
        } catch (e) {
            // 响应丢失时，仅当完整正文（含本次生成的 UUID）已落库才确认成功。
            uncertain = true;
            if (await kv.get(key) !== next) throw e;
            uncertain = false;
        }
        if (!importing && raw != null) ctx.waitUntil(handleSmartBackup(env, raw));
        await bumpRev(env, rev);
        return Response.json({ success: true, rev }, { headers });
    } catch (e) {
        console.error('Navigation write failed:', marker, e);
        return fail(503, uncertain ? 'WRITE_UNCERTAIN' : 'SAVE_FAILED');
    } finally {
        // 提交超时后可能仍在写入，结果不明时保留标记，不能按时间抢锁。
        if (!uncertain) {
            try { await kv.delete(marker); }
            catch (e) { console.warn('Navigation marker cleanup failed:', marker, e); }
        }
    }
}

function publicNavigation({ categories: allCategories, menus }) {
    const categories = filterPublic(allCategories);
    return { categories, menus: publicMenus(menus, allCategories, categories) };
}

function filterPublic(categories) {
    const out = {};
    for (const name in categories) {
        const cat = categories[name];
        if (cat && cat.isHidden) continue;
        const publicLinks = (cat && Array.isArray(cat.links) ? cat.links : []).filter(l => !l.isPrivate);
        if (publicLinks.length > 0) out[name] = { ...(cat || {}), links: publicLinks };
    }
    return out;
}

function corsHeaders(request, env) {
    const list = env && env.ALLOWED_ORIGINS ? env.ALLOWED_ORIGINS.split(',').filter(Boolean) : [];
    const origin = request ? request.headers.get('Origin') : null;
    if (!origin || !list.includes(origin)) return {};
    return {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Credentials': 'true',
        'Vary': 'Origin',
    };
}

const FETCH_ICON_MAX_HTML = 1 * 1024 * 1024; 
async function fetchBestIcon(targetUrl) {
    const headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
    };

    let u;
    try { u = new URL(targetUrl); } catch { console.warn('icon local: bad url'); return null; }
    if (!ICON_SCHEME_OK.has(u.protocol) || HOST_DENY.test(u.hostname)) {
        console.warn('icon local: blocked', u.hostname);
        return null;
    }

    const scoreCandidate = (c) =>
        (c.apple ? 2 : 0) +
        (c.size >= 180 ? 3 : c.size >= 96 ? 2 : c.size > 0 ? 1 : 0) +
        (/^image\/(png|jpeg|svg\+xml)$/.test(c.type) ? 1 : 0);

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    try {
        const response = await fetch(targetUrl, {
            headers: headers,
            redirect: 'follow',
            signal: ctrl.signal
        });
        if (!response.ok) return null;

        const candidates = [];
        const seen = new Set();
        if (!response.body) return null;
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let html = '';
        let total = 0;
        try {
            for (;;) {
                const { done, value } = await reader.read();
                if (done) break;
                total += value ? value.byteLength : 0;
                html += decoder.decode(value, { stream: true });
                if (/<\/head\s*>/i.test(html) || total > FETCH_ICON_MAX_HTML) break;
            }
        } catch {
        } finally {
            try { await reader.cancel(); } catch { }
        }

        // EdgeOne V8 运行时不提供 HTMLRewriter，这里用正则解析 <head> 内的 <link> 标签。
        const headHtml = html.split(/<\/head\s*>/i)[0];
        const linkRe = /<link\b[^>]*>/gi;
        let tagMatch;
        while ((tagMatch = linkRe.exec(headHtml))) {
            const attrs = {};
            const attrRe = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
            let attrMatch;
            while ((attrMatch = attrRe.exec(tagMatch[0]))) {
                attrs[attrMatch[1].toLowerCase()] = attrMatch[2] !== undefined
                    ? attrMatch[2]
                    : (attrMatch[3] !== undefined ? attrMatch[3] : attrMatch[4]);
            }
            const words = (attrs.rel || '').toLowerCase().split(/\s+/);
            const apple = words.includes('apple-touch-icon');
            if (!apple && !words.includes('icon')) continue;
            const h = attrs.href;
            if (!h) continue;
            let abs;
            try { abs = new URL(h, targetUrl).toString(); } catch { continue; }
            if (seen.has(abs)) continue;
            seen.add(abs);
            let size = 0;
            for (const m of (attrs.sizes || '').matchAll(/(\d+)x(\d+)/g)) {
                size = Math.max(size, Number(m[1]), Number(m[2]));
            }
            candidates.push({ url: abs, apple, size, type: (attrs.type || '').toLowerCase() });
        }

        candidates.sort((a, b) => scoreCandidate(b) - scoreCandidate(a));
        const urls = [];
        const pushUrl = (x) => { if (!urls.includes(x)) urls.push(x); };
        candidates.slice(0, 3).forEach((c) => pushUrl(c.url));
        pushUrl(new URL('/favicon.ico', targetUrl).toString());
        pushUrl(new URL('/favicon.svg', targetUrl).toString());
        const deadline = Date.now() + 4000;
        for (const iconUrl of urls) {
            const ms = Math.min(1500, deadline - Date.now());
            if (ms <= 0) break;
            const res = await safeFetchIcon(iconUrl, ms, true);
            if (res) return res;
        }
        return null;
    } catch (e) {
        // console.warn('icon local failed', e && e.message);
        return null;
    } finally {
        clearTimeout(timer);
    }
}

const ICON_SCHEME_OK = new Set(['http:', 'https:']);
const HOST_DENY = /(^|\.)(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|metadata\.google|i-1\.internal)/i;
// 只接受位图，绝不放行 HTML/SVG/XML。SVG 仅对「可信图床」放行（见 safeFetchIcon 的 allowSvg）
const ICON_CT_OK = /^image\/(png|jpeg|gif|webp|ico|x-icon|vnd\.microsoft\.icon|avif|bmp)/i;

async function safeFetchIcon(target, ms = 3500, allowSvg = false) {
    let u;
    try { u = new URL(target); } catch { return null; }
    if (!ICON_SCHEME_OK.has(u.protocol)) return null;
    if (HOST_DENY.test(u.hostname)) return null;

    try {
        const res = await fetch(u.toString(), {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' },
            redirect: 'follow',
            // fetch 在收到响应头时即返回，超时信号还要覆盖之后转发图片正文的过程。
            signal: AbortSignal.timeout(ms),
        });
        if (!res.ok) return null;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (allowSvg) {
            if (!ICON_CT_OK.test(ct) && ct !== 'image/svg+xml') return null;
        } else if (!ICON_CT_OK.test(ct)) {
            return null;
        }
        return res;
    } catch {
        return null;
    }
}

async function handleThemeProxy(request, ctx) {
    const url = new URL(request.url);
    const id = url.searchParams.get('id');

    if (!id) return new Response(JSON.stringify({ error: 'Missing id' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });

    const targetUrl = 'https://tweakcn.com/r/themes/' + encodeURIComponent(id);

    const cacheKey = new Request(url.toString(), request);
    let response = await cacheMatch(cacheKey);

    if (response) {
        response = new Response(response.body, response);
        response.headers.set('X-Theme-Cache-Status', 'HIT');
        return response;
    }

    try {
        const upstream = await fetch(targetUrl, {
            headers: { 'Accept': 'application/json', 'User-Agent': 'tweakcn-theme-proxy/1.0' },
        });
        if (!upstream.ok) {
            return new Response(JSON.stringify({ error: 'upstream ' + upstream.status }), {
                status: upstream.status,
                headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
            });
        }
        const body = await upstream.text();
        response = new Response(body, {
            status: 200,
            headers: {
                'Content-Type': 'application/json',
                'Cache-Control': 'public, max-age=300, s-maxage=300',
                'Access-Control-Allow-Origin': '*',
                'X-Theme-Cache-Status': 'MISS',
            },
        });
        ctx.waitUntil(cachePut(cacheKey, response.clone()));
        return response;
    } catch (e) {
        return new Response(JSON.stringify({ error: 'failed to fetch theme: ' + e.message }), {
            status: 502,
            headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        });
    }
}

async function handleIconProxy(request, ctx) {
    const url = new URL(request.url);
    const targetUrl = url.searchParams.get('url');
    // src 表示用户指定的完整图标地址，按图片直取，不再猜测站点 favicon。
    const customIcon = url.searchParams.get('src');

    if (!targetUrl && !customIcon) return new Response('Missing URL', { status: 400 });

    const cacheKey = new Request(url.toString(), request);

    let response = await cacheMatch(cacheKey);

    const buildResp = (body, extraHeaders = {}) => new Response(body, {
        status: 200,
        headers: {
            'Content-Type': 'image/png',
            'X-Content-Type-Options': 'nosniff',
            'Content-Security-Policy': "default-src 'none'; sandbox",
            'Content-Disposition': 'inline; filename="icon"',
            'Referrer-Policy': 'no-referrer',
            'Cross-Origin-Resource-Policy': 'same-origin',
            ...extraHeaders,
        }
    });
    // 对已通过 safeFetchIcon 白名单(位图/SVG)的上游 Response，按其真实类型返回。
    const buildRespFromUpstream = (upstream, extraHeaders = {}) => {
        const rawCt = (upstream.headers.get('content-type') || '').toLowerCase();
        const ct = rawCt === 'image/svg+xml' ? 'image/svg+xml' : 'image/png';
        return buildResp(upstream.body, { 'Content-Type': ct, ...extraHeaders });
    };
    if (response) {
        response = new Response(response.body, response);
        response.headers.set('X-Icon-Cache-Status', 'HIT');
    } else {
        let upstreamResponse = null;
        if (customIcon) {
            upstreamResponse = await safeFetchIcon(customIcon, 3500, true);
        } else if (PREFER_ICON_API) {
            const upstreamApi = `${ICON_API}${encodeURIComponent(targetUrl)}`;
            upstreamResponse = await safeFetchIcon(upstreamApi, 3500, true);
            if (!upstreamResponse) {
                upstreamResponse = await safeFetchIcon(new URL('/favicon.ico', targetUrl).toString(), 3500);
                if (!upstreamResponse) {
                    upstreamResponse = await fetchBestIcon(targetUrl);
                }
            }
        } else {
            upstreamResponse = await safeFetchIcon(new URL('/favicon.ico', targetUrl).toString(), 3500);
            if (!upstreamResponse) {
                upstreamResponse = await fetchBestIcon(targetUrl);
            }
        }
        if (upstreamResponse) {
            response = buildRespFromUpstream(upstreamResponse, {
                'Cache-Control': 'public, max-age=604800, s-maxage=604800, immutable',
                'Access-Control-Allow-Origin': '*',
                'X-Icon-Cache-Status': 'MISS',
            });
            if (EDGE_CACHE) ctx.waitUntil(cachePut(cacheKey, response.clone()));
        } else {
            const fallbackSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" style="display:block;width:100%;height:100%"><rect width="64" height="64" fill="white"/><path fill="black" d="M62 32C62 15.432 48.568 2 32 2C15.861 2 2.703 14.746 2.031 30.72c-.008.196-.01.395-.014.592c-.005.23-.017.458-.017.688v.101C2 48.614 15.432 62 32 62s30-13.386 30-29.899l-.002-.049zM37.99 59.351c-.525-.285-1.029-.752-1.234-1.388c-.371-1.152-.084-2.046.342-3.086c.34-.833-.117-1.795.109-2.667c.441-1.697.973-3.536.809-5.359c-.102-1.119-.35-1.17-1.178-1.816c-.873-.685-.873-1.654-1.457-2.52c-.529-.787.895-3.777.498-3.959c-.445-.205-1.457.063-1.777-.362c-.344-.458-.584-.999-1.057-1.354c-.305-.229-1.654-.995-2.014-.941c-1.813.271-3.777-1.497-4.934-2.65c-.797-.791-1.129-1.678-1.713-2.593c-.494-.775-1.242-.842-1.609-1.803c-.385-1.004-.156-2.29-.273-3.346c-.127-1.135-.691-1.497-1.396-2.365c-1.508-1.863-2.063-4.643-4.924-4.643c-1.537 0-1.428 3.348-2.666 2.899c-1.4-.507-3.566 1.891-3.535 1.568c.164-1.674 1.883-2.488 2.051-2.987c.549-1.638-2.453-1.246-2.068-2.612c.188-.672 2.098-1.161 1.703-1.562c-.119-.122-1.58-1.147-1.508-1.198c.271-.19 1.449.412 1.193-.37c-.086-.26-.225-.499-.357-.74a28 28 0 0 1 1.92-1.975c1.014-.083 2.066-.02 2.447.054c2.416.476 3.256 1.699 5.672.794c1.162-.434 5.445.319 6.059 1.537c.334.666 1.578-.403 2.063-.475c.52-.078 1.695.723 2.053.232c.943-1.291-.604-1.827 1.223-.833c1.225.667 3.619-2.266 2.861 1.181c-.547 2.485-2.557 2.54-4.031 4.159c-1.451 1.594 2.871 2.028 2.982 3.468c.32 4.146 2.531-.338 1.939-1.812c-1.145-2.855 1.303-2.071 2.289-.257c.547 1.007.963.159 1.633-.192c.543-.283.688 1.25.805 1.517c.385.887 1.65 1.152 1.436 2.294c-.238 1.259-1.133.881-2.008 1.094c-.977.237.158 1.059.016 1.359c-.154.328-1.332.464-1.646.65c-.924.544-.359 1.605-1.082 2.175c-.496.392-.996.137-1.092.871c-.113.865-1.707 1.143-1.5 1.97c.057.227.516 1.923.227 2.013c-.133.043-1.184-1.475-1.471-1.627c-.568-.301-3.15-.055-3.482 1.654c-.215 1.105 1.563 2.85 2.016 1.328c.561-1.873.828 1.091.693 1.207c.268.234 1.836-.385 1.371.7c-.197.459.193 1.656.889 1.287c.291-.154 1.041.31 1.172.061a2.14 2.14 0 0 1 .742-.692c.701-.41 1.75-.025 2.518.02c.469.027 4.313 2.124 4.334 2.545c.084 1.575 2.99 1.37 3.436 1.933c1.199 1.526.83.751-.045 2.706c-.441.984-.057 2.191-1.125 2.904c-.514.342-1.141.171-1.598.655c-.412.437-.25.959-.5 1.464c-.301.601-4.346 4.236-4.613 5.115c-.133.441-1.34.825-.322 1.248c.592.174-1.311 1.973-.396 2.718c.223.181.369.334.479.471c-.457.122-.91.233-1.369.333M35.594 4.237c-.039.145.02.316.271.483c.566.375-.162 1.208-.943.671c-.779-.537-2.531.241-2.41.644c.119.403.66.563 1.496.242c.834-.322 1.178.048 1.318.43c.096.259 0 .403-.027.752c-.025.349-.996.107-1.803.162c-.809.054-1.67-.162-1.645-.619c.027-.456-.861-1.289-1.391-1.637c-.529-.348.232-1.1.934-.537c.699.564.727-.107 1.535-.321c.459-.122.275-.305.119-.479q1.29.047 2.546.209m3.517 8.869c.605.164 1.656.929 1.656 1.291c0 .363-.477.817-.688.765c-1.523-.371-2.807-1.874-3.514-2.697c-1.234-1.435-1.156-.205-3.111-.826c-.5-.16-1.293-1.711-.768-2.476s1.131-.886 1.615-.683c.484.2 1.898-.645 2.223.362c.322 1.007 1.211 2.292 2.02 2.636c.81.342-.04 1.464.567 1.628m.485 4.673c.242.483-1.455-.564-1.859-1.047c-.402-.482-1.01-1.571-.523-2.054c.484-.482 1.57 1.005 2.141 1.33c1.129.645-.001 1.289.241 1.771m-8.594-7.315c.117-.161.365.242.586.645s-.084.971-.586.885c-.502-.084-.281-1.136 0-1.53m0-4.052s.473 1.154 0 .966s-.496-.671 0-.966m.096 3.65c-.135-.321-.166-1.64.162-2.04c.484-.59 1.266.564.74 1.02c-.525.457-.768 1.343-.902 1.02m-6.077 1.415c-.879-.063-.898-.823-1.02-1.226s-.85.765-1.586 0s.172-1.771.01-2.376c-.162-.604 1.736 0 2.02 0s1.051 1.248 1.252 1.227c.203-.02 1.293.987 1.293.584c0-.402.166-1.088.93-1.168c1.172-.121.121 1.289.08 1.838c-.039.549.891 1.504 1.232 1.907c.344.403-.867.686-1.07.443c-.201-.242-.727 0-1.172.322c-.443.322-1.656-.443-2.221-.685c-.566-.241 1.131-.804.252-.866m3.141-6.354c.781.269 1.225.51 1.609 0c.371-.492.654 1.073.385 1.502c-.27.431-.781.324-.863 0c-.08-.32-1.912-1.771-1.131-1.502m1.131 4.859c-.268-.35-.295-.752 0-1.047c.297-.295.201-.644.729-.751c.26-.054.295.348.295.724s.324.859 0 1.448c-.323.589-.754-.026-1.024-.374m2.205-5.969c-.012.074-.061.118-.184.106a.6.6 0 0 1-.236-.095q.21-.008.42-.011M25.389 5.15c.619 0 .539.418 1.051.719c.512.3.242-1.552.592-.854c.35.697 1.389 1.664.889 1.851c-.43.163-2.234.859-2.396.739s-.377-.63-.809-.739c-.432-.107-.889-1.127-1.186-1.1c-.113.01-.123-.184-.049-.442a28 28 0 0 1 1.572-.455c.058.158.146.281.336.281m13.519 30.025c-.645.666-1.756-.464-2.523-.424s-1.152-.765-1.818-.684c-.668.079.182-.847 1.111-.362c.927.483 3.756.925 3.23 1.47m12.93-22.934c-.188.24-.402.408-.607.585c-.605.524-1.736.484-1.898.846s-.566 1.489-1.98 1.494s-1.01 2.131-1.131 2.738s-.443 1.325-.848.801s-.566-.323-1.816-1.853s-.77-2.375-.365-2.818c.404-.442.566-1.49 0-1.329s-.889-.202-.768-.703s.727-.867 0-1.402s-.324-2.445-.889-4.189c-.566-1.745-1.334-.51-2.586-.443s-1.455-.873-.889-1.303a27.95 27.95 0 0 1 13.777 7.576"/></svg>';
            response = new Response(fallbackSvg, {
                status: 200,
                headers: {
                    'Content-Type': 'image/svg+xml',
                    'Cache-Control': 'public, max-age=604800, s-maxage=604800, immutable',
                    'Access-Control-Allow-Origin': '*',
                    'X-Icon-Cache-Status': 'DEFAULT',
                    'Cross-Origin-Resource-Policy': 'same-origin',
                },
            });
        }
    }

    return response;
}

const MIN_BACKUP_INTERVAL_MS = 10 * 60 * 1000;
const MAX_BACKUPS = 10;

// 导入必须等快照写入完成。节流和忽略备份失败仅适用于普通保存。
async function writeBackup(env, currentData) {
    const kvStore = getKV(env);
    const prefix = `backup_${userKey(env)}_`;
    const keys = await kvListAll(kvStore, prefix);
    const now = Date.now();
    const date = new Date(now + 8 * 3600 * 1000);
    const dateStr = date.toISOString().replace(/[:.]/g, '-');
    // 同一毫秒内的多次备份也不能相互覆盖。
    await kvStore.put(prefix + dateStr + '-' + crypto.randomUUID(), currentData);
    await kvStore.put(BACKUP_TS_KEY, String(now));

    if (keys.length >= MAX_BACKUPS) {
        keys.sort((a, b) => a.name.localeCompare(b.name));
        for (const key of keys.slice(0, keys.length + 1 - MAX_BACKUPS)) {
            await kvStore.delete(key.name);
        }
    }
}

async function handleSmartBackup(env, currentData) {
    try {
        const kvStore = getKV(env);
        // EdgeOne KV 的 key 没有 metadata，用独立的时间戳 key 控制备份频率。
        try {
            const lastTs = Number(await kvStore.get(BACKUP_TS_KEY, 'text')) || 0;
            if (lastTs && Date.now() - lastTs < MIN_BACKUP_INTERVAL_MS) return;
        } catch (e) { /* ignore */ }

        await writeBackup(env, currentData);
    } catch (e) {
        console.error("Smart backup failed:", e);
    }
}

function assertEnv(env) {
    const messages = [];
    if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) {
        messages.push('JWT_SECRET 未配置或强度不足（需 ≥32 字符）');
    }
    if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 8) {
        messages.push('ADMIN_PASSWORD 未配置或过短');
    }
    try {
        getKV(env);
    } catch (e) {
        messages.push(e.message);
    }
    if (messages.length > 0) {
        const e = new Error(`FATAL: 配置缺失或无效: ${messages.join('; ')}`);
        e.code = 'CONFIG_ERROR';
        e.messages = messages;
        throw e;
    }
}

async function readJsonBody(request, maxBytes = 8 * 1024 * 1024) {
    const len = Number(request.headers.get('content-length') || 0);
    if (len > maxBytes) return { ok: false, reason: 'TOO_LARGE' };
    let text;
    try { text = await request.text(); } catch { return { ok: false, reason: 'READ_FAILED' }; }
    if (text.length > maxBytes) return { ok: false, reason: 'TOO_LARGE' };
    try { return { ok: true, data: JSON.parse(text) }; }
    catch { return { ok: false, reason: 'BAD_JSON' }; }
}

// 本地开发只在进程内记录登录失败，不读写已关联项目的限流记录。
function createLocalLoginLimits() {
    const records = new Map();
    return {
        get(key) { return records.get(key); },
        put(key, value) { records.set(key, value); },
        delete(key) { records.delete(key); },
    };
}

// Makers 会为每个请求重新执行模块代码，计数器需要在同一开发进程内复用。
const localLoginLimits = isLocalMakersDev
    ? (globalThis.__NAV_DEV_LOGIN_LIMITS__ ??= createLocalLoginLimits())
    : null;

export async function handleFetch(request, env, ctx) {
        const url = new URL(request.url);
        if (url.pathname === clientScriptPath) {
            return new Response(clientScript, { headers: {
                'Content-Type': 'text/javascript; charset=utf-8',
                'Cache-Control': 'public, max-age=31536000, immutable',
            } });
        }
        if (url.pathname === '/robots.txt') {
            return new Response('User-agent: *\nAllow: /\n', { headers: {
                'Content-Type': 'text/plain; charset=utf-8',
                'Cache-Control': 'public, max-age=86400',
            } });
        }
        if (browserAssets.has(url.pathname)) {
            const script = url.pathname.endsWith('.js');
            return new Response(browserAssets.get(url.pathname), { headers: {
                'Content-Type': script ? 'text/javascript; charset=utf-8' : 'text/css; charset=utf-8',
                'Cache-Control': 'public, max-age=31536000, immutable',
            } });
        }

        try {
            assertEnv(env);
        } catch (e) {
            console.error('CONFIG_ERROR:', e.message);
            return new Response(JSON.stringify({
                error: 'Server is not configured',
                messages: (e.code === 'CONFIG_ERROR' && Array.isArray(e.messages)) ? e.messages : []
            }), {
                status: 500,
                headers: {
                    'Content-Type': 'application/json',
                    ...corsHeaders(request, env),
                }
            });
        }

        resolveConfig(env);

        try {
            if (request.method === 'OPTIONS') {
                return new Response(null, { headers: {
                    ...corsHeaders(request, env),
                    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Confirm-Empty, X-Nav-Rev',
                    'Access-Control-Max-Age': '86400',
                } });
            }

            if (url.pathname === '/api/icon') {
                return handleIconProxy(request, ctx);
            }

            if (url.pathname === '/api/theme-proxy') {
                return handleThemeProxy(request, ctx);
            }

            if (url.pathname === '/api/getTheme') {
                return handleGetTheme(request, env);
            }

            if (url.pathname === '/api/saveTheme' && request.method === 'POST') {
                return handleSaveTheme(request, env);
            }

        if (url.pathname === '/' || url.pathname === '/index.html') {
            const now = () => globalThis.performance?.now?.() ?? Date.now();
            const timings = [];
            let start = now();
            function mark(name) {
                const end = now();
                timings.push(`${name};dur=${Math.max(0, end - start).toFixed(1)}`);
                start = end;
            }
            function withTiming(response) {
                response.headers.set('Server-Timing', timings.join(', '));
                return response;
            }

            // 主题与公开数据并行读取；公开数据直接注入首屏，省掉 /api/getLinks 往返
            const [theme, { data, error }] = await Promise.all([
                getPublishedTheme(env),
                readLinksKv(env),
            ]);
            mark('read');
            const bootstrap = error ? { error } : publicNavigation(data);
            mark('filter');
            const body = buildHtml(theme, bootstrap);
            mark('html');

            if (error) {
                return withTiming(new Response(body, {
                    status: linksErrorStatus(error),
                    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
                }));
            }

            // 以当前公开内容校验，避免书签转为私密后仍返回旧页面的 304。
            const etag = await htmlEtag(body);
            mark('etag');
            if (request.headers.get('If-None-Match') === etag) {
                return withTiming(new Response(null, {
                    status: 304,
                    headers: {
                        'ETag': etag,
                        // no-cache：浏览器每次都带 etag 回源校验，避免旧页面被续命
                        'Cache-Control': 'no-cache',
                    },
                }));
            }

            const rev = (theme && theme.updatedAt) || 0;
            // 缓存 key 带上 etag：代码/HTML 改动后 etag 变化，自动绕过旧版本的 HTML 缓存
            const cacheKey = new Request(url.origin + '/?tr=' + rev + '&v=' + encodeURIComponent(etag), { method: 'GET' });
            const hit = await cacheMatch(cacheKey);
            if (EDGE_CACHE) mark(hit ? 'cache-hit' : 'cache-miss');
            if (hit) {
                const r = new Response(hit.body, hit);
                r.headers.set('Cache-Control', 'no-cache');
                return withTiming(r);
            }

            const res = new Response(body, {
                headers: {
                    'Content-Type': 'text/html; charset=utf-8',
                    'ETag': etag,
                    'Cache-Control': 'no-cache',
                    'Vary': 'Accept-Encoding',
                },
            });
            // 单次请求的耗时仅写入客户端响应。
            ctx.waitUntil(cachePut(cacheKey, res.clone()));
            return withTiming(res);
        }

        if (url.pathname === '/api/login' && request.method === 'POST') {
            const RATE_LIMIT_PREFIX = '__limit__';
            const MAX_ATTEMPTS = 5;
            const LOCK_MS = isLocalMakersDev ? 30_000 : 900_000;
            const loginFailed = locked => new Response(JSON.stringify({ valid: false, locked }), {
                status: locked ? 429 : 403,
                headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json' },
            });
            try {
                const clientIP = getClientIp(request);
                const rateLimitKey = `${RATE_LIMIT_PREFIX}login_${clientIP}`;
                const kvStore = localLoginLimits ?? getKV(env);
                const rawLimit = await kvStore.get(rateLimitKey, 'text');
                let attempts = 0;
                let expiredAt = 0;
                if (rawLimit) {
                    try {
                        const rec = JSON.parse(rawLimit);
                        attempts = parseInt(rec && rec.n) || 0;
                        expiredAt = Number(rec && rec.exp) || 0;
                    } catch {
                        attempts = parseInt(rawLimit) || 0;
                    }
                }
                // EdgeOne KV 不支持 expirationTtl/metadata，过期判断放在值里自己做。
                if (expiredAt && expiredAt <= Date.now()) {
                    attempts = 0;
                    expiredAt = 0;
                    try { await kvStore.delete(rateLimitKey); } catch { }
                }

                if (attempts >= MAX_ATTEMPTS) return loginFailed(true);

                const { password } = await request.json();
                const passwordOk = typeof password === 'string' && (await timingSafeStringEqual(password, env.ADMIN_PASSWORD));
                if (!passwordOk) {
                    const newAttempts = attempts + 1;
                    const newExpiredAt = Date.now() + LOCK_MS;
                    await kvStore.put(rateLimitKey, JSON.stringify({ n: newAttempts, exp: newExpiredAt }));
                    return loginFailed(newAttempts >= MAX_ATTEMPTS);
                }
                await kvStore.delete(rateLimitKey);

                const currentTime = Math.floor(Date.now() / 1000);
                const kid = await currentKeyGen(env);

                const accessTokenPayload = { 
                    iat: currentTime, 
                    exp: currentTime + 7200, 
                    role: 'admin',
                    type: 'access',
                    kid
                };
                const accessToken = await createJWT(accessTokenPayload, env.JWT_SECRET);
                
                const refreshTokenPayload = { 
                    iat: currentTime, 
                    exp: currentTime + 2592000, 
                    role: 'admin',
                    type: 'refresh',
                    kid
                };
                const refreshToken = await createJWT(refreshTokenPayload, env.JWT_SECRET);
                
                const response = new Response(JSON.stringify({ 
                    valid: true, 
                    token: `Bearer ${accessToken}` 
                }), { 
                    status: 200, 
                    headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json' } 
                });
                
                response.headers.append('Set-Cookie', `refreshToken=${refreshToken}; HttpOnly; Secure; SameSite=Strict; Path=/api/refreshToken; Max-Age=2592000`);
                
                return response;
            } catch (e) {
                return new Response(JSON.stringify({ valid: false, error: 'Auth failed' }), { status: 403, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json' } });
            }
        }

        if (url.pathname === '/api/refreshToken' && request.method === 'POST') {
            try {
                const cookies = parseCookie(request.headers.get('Cookie'));
                const refreshToken = cookies.refreshToken;
                
                if (!refreshToken) {
                    return new Response(JSON.stringify({ error: 'Refresh token missing' }), { status: 401, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json' } });
                }
                
                const payload = await validateJWT(refreshToken, env.JWT_SECRET);
                const currentTime = Math.floor(Date.now() / 1000);

                if (!payload || payload.exp < currentTime) {
                    return new Response(JSON.stringify({ error: 'Refresh token expired' }), { status: 401, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json' } });
                }
                
                if (payload.type !== 'refresh') {
                    return new Response(JSON.stringify({ error: 'Invalid token type' }), { status: 400, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json' } });
                }

                const kid = await currentKeyGen(env);
                if (!payload.kid || payload.kid !== kid) {
                    return new Response(JSON.stringify({ error: 'Refresh token revoked' }), { status: 401, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json' } });
                }
                
                const newAccessTokenPayload = { 
                    iat: currentTime, 
                    exp: currentTime + 7200, 
                    role: 'admin',
                    type: 'access',
                    kid
                };
                const newAccessToken = await createJWT(newAccessTokenPayload, env.JWT_SECRET);

                const newRefreshTokenPayload = {
                    iat: currentTime,
                    exp: currentTime + 2592000,
                    role: 'admin',
                    type: 'refresh',
                    kid
                };
                const newRefreshToken = await createJWT(newRefreshTokenPayload, env.JWT_SECRET);
                
                const response = new Response(JSON.stringify({ 
                    accessToken: `Bearer ${newAccessToken}` 
                }), { 
                    status: 200, 
                    headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json' } 
                });

                response.headers.append('Set-Cookie', `refreshToken=${newRefreshToken}; HttpOnly; Secure; SameSite=Strict; Path=/api/refreshToken; Max-Age=2592000`);

                return response;
            } catch (e) {
                return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json' } });
            }
        }

        if (url.pathname === '/api/validateToken') {
            const validation = await validateServerToken(request.headers.get('Authorization'), env);
            return new Response(JSON.stringify(validation.isValid ? { valid: true } : validation.response), {
                status: validation.status || 200, 
                headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json' }
            });
        }

        if (url.pathname === '/api/getLinks') {
            const authHeader = request.headers.get('Authorization');

            // 已携带凭证的请求不能静默降级为公开子集，否则保存时可能丢失私密书签。
            if (authHeader !== null) {
                const v = await validateServerToken(authHeader, env);
                if (!v.isValid) return Response.json(v.response, {
                    status: v.status, headers: { ...corsHeaders(request, env), 'Cache-Control': 'no-store' },
                });
            }

            // 访客也读取最新正文，避免其他实例在书签转为私密后仍返回旧的公开快照。
            const { data, error } = await readLinksKv(env);
            if (error) return linksErrorResponse(error, request, env);

            for (const [name, category] of Object.entries(data.categories)) {
                for (const link of category.links) link.category ??= name;
            }
            const full = authHeader !== null;
            return Response.json(full ? data : publicNavigation(data), { headers: {
                'Cache-Control': 'no-store', 'Vary': 'Accept-Encoding',
                'X-KV-Cache': 'BYPASS', 'X-Nav-Scope': full ? 'full' : 'public',
            } });
        }

        if (url.pathname === '/api/saveData' && request.method === 'POST') {
            const validation = await validateServerToken(request.headers.get('Authorization'), env);
            if (!validation.isValid) return new Response(JSON.stringify(validation.response), { status: validation.status, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json'} });

            const body = await readJsonBody(request);
            if (!body.ok) return new Response(JSON.stringify({ error: body.reason }), { status: body.reason === 'TOO_LARGE' ? 413 : 400, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json'} });
            // 书签和菜单可独立保存。未提交的字段沿用存储中的最新值。
            const categories = body.data?.categories;
            const rawMenus = body.data?.menus;
            const menus = rawMenus === undefined ? undefined : sanitizeMenus(rawMenus);
            if (menus === null || (menus === undefined && categories === undefined)) {
                return Response.json({error: 'INVALID_MENUS'}, {status: 422, headers: corsHeaders(request, env)});
            }
            if (categories !== undefined) {
                const check = validateCategories(categories);
                if (!check.ok) return Response.json({error: 'INVALID_DATA', detail: check.reason}, {status: 422, headers: corsHeaders(request, env)});
            }

            return commitLinks(request, env, ctx, { categories, menus });
        }

        if (url.pathname === '/api/backupData' && request.method === 'POST') {
            const validation = await validateServerToken(request.headers.get('Authorization'), env);
            if (!validation.isValid) return new Response(JSON.stringify(validation.response), { status: validation.status, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json'} });
            
            const { raw, error } = await readLinksKv(env);
            if (error) return linksErrorResponse(error, request, env);
            
            if (raw != null) {
                await writeBackup(env, raw);
                return Response.json({ success: true }, { headers: corsHeaders(request, env) });
            }
            return new Response(JSON.stringify({ success: false, error: 'User data not found' }), { status: 404, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json'} });
        }
        
        if (url.pathname === '/api/exportData' && request.method === 'POST') {
             const validation = await validateServerToken(request.headers.get('Authorization'), env);
             if (!validation.isValid) return new Response(JSON.stringify(validation.response), { status: validation.status, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json'} });
             
             const { raw, error } = await readLinksKv(env);
             if (error) return linksErrorResponse(error, request, env);
             return new Response(raw ?? JSON.stringify({ categories: {} }), { status: 200, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json'} });
        }
        
        if (url.pathname === '/api/importData' && request.method === 'POST') {
            const headers = corsHeaders(request, env);
            const validation = await validateServerToken(request.headers.get('Authorization'), env);
            if (!validation.isValid) return Response.json(validation.response, { status: validation.status, headers });

            const body = await readJsonBody(request);
            if (!body.ok) return Response.json({ error: body.reason }, { status: body.reason === 'TOO_LARGE' ? 413 : 400, headers });
            const check = validateImport(body.data);
            if (!check.ok) {
                const error = check.reason === 'INVALID_MENUS' ? 'INVALID_MENUS' : 'INVALID_DATA';
                return Response.json({ error, detail: check.reason }, { status: 422, headers });
            }
            // 确认信息必须来自文件之外，不能由配置文件自行声明。
            if (check.total === 0 && request.headers.get('X-Confirm-Empty') !== 'true') {
                return Response.json({ error: 'EMPTY_CONFIRMATION_REQUIRED' }, { status: 422, headers });
            }

            return commitLinks(request, env, ctx, { categories: body.data.categories, menus: check.menus }, true);
        }

        if (url.pathname === '/api/logout' && request.method === 'POST') {
            const validation = await validateServerToken(request.headers.get('Authorization'), env);
            if (!validation.isValid) return new Response(JSON.stringify(validation.response), { status: validation.status, headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json'} });
            await bumpKeyGen(env);
            const response = new Response(JSON.stringify({ success: true }), {
                status: 200,
                headers: { ...corsHeaders(request, env), 'Content-Type': 'application/json' }
            });
            response.headers.append('Set-Cookie', 'refreshToken=; HttpOnly; Secure; SameSite=Strict; Path=/api/refreshToken; Max-Age=0');
            return response;
        }

        return new Response('Not Found', { status: 404, headers: corsHeaders(request, env) });
        } catch (e) {
            console.error('UNHANDLED', e, url.pathname, request.method);
            return new Response(JSON.stringify({ error: 'INTERNAL' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
        }
}

/**
 * EdgeOne Makers / Pages Functions 入口。
 * context: { request, env, params, waitUntil }
 */
export async function onRequest(context) {
    const request = context && context.request;
    const env = (context && context.env) || {};
    const waitUntil = context && typeof context.waitUntil === 'function'
        ? context.waitUntil.bind(context)
        : null;
    const ctx = { waitUntil: waitUntil || (() => {}) };
    return handleFetch(request, env, ctx);
}
