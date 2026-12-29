<script setup>
import { computed, inject, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { FullScreen, Link, Upload, Close } from '@element-plus/icons-vue';
import { ElButton, ElDialog, ElInput, ElSwitch, ElSelect, ElOption } from './elements.js';
import { createWallpaper, presets, modes, libraryLimit, intervalLimit } from './wallpaper.js';
import './wallpaper.css';

const scene = inject('actions').wallpaperScene;
const wallpaper = createWallpaper(scene);
const {state} = wallpaper;
const draft = computed(() => state.draft);
const busy = computed(() => state.importing || state.saving);
const invalid = computed(wallpaper.validation);
const preview = ref();
const address = ref('');
const online = ref(false);
const full = ref(false);
const selected = computed(() => [...presets, ...draft.value.library].find(item => item.id === draft.value.selected));
const groups = computed(() => [
    {name: '系统预设', items: presets},
    {name: '我的壁纸', items: draft.value.library, custom: true},
]);

defineEmits(['closed']);
defineExpose({open: wallpaper.open, ready: computed(() => state.ready)});

function visibility() {
    wallpaper.visibility(document.hidden);
}
onMounted(() => {
    visibility();
    document.addEventListener('visibilitychange', visibility);
    wallpaper.start();
});
onUnmounted(() => {
    document.removeEventListener('visibilitychange', visibility);
    wallpaper.dispose();
});

// 缩略图仅在弹窗内持有临时地址。预览直接缩小当前画布，保留视口比例和实际平铺密度。
const vThumbnail = {
    mounted(el, {value}) { el.src = URL.createObjectURL(value); },
    unmounted(el) { URL.revokeObjectURL(el.src); },
};
function drawPreview() {
    const canvas = preview.value;
    const source = scene.currentCanvas();
    if (!canvas || !source) return;
    canvas.classList.toggle('wallpaper', source.classList.contains('wallpaper'));
    const scale = Math.min(400 / source.width, 280 / source.height);
    canvas.width = Math.max(1, Math.round(source.width * scale));
    canvas.height = Math.max(1, Math.round(source.height * scale));
    canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
}
watch([preview, () => state.preview], drawPreview, {flush: 'post'});
watch(draft, (value, previous, cleanup) => {
    if (!value) {
        full.value = online.value = false;
        address.value = '';
        return;
    }
    const observer = new MutationObserver(drawPreview);
    observer.observe(document.getElementById('lake-scene'), {childList: true});
    cleanup(() => observer.disconnect());
});

function cancel() {
    if (full.value) full.value = false;
    else if (!state.saving) wallpaper.close();
}
function files(event) {
    const list = Array.from(event.target.files);
    event.target.value = '';
    if (list.length) wallpaper.add(list);
}
function pickFiles() {
    document.getElementById('wallpaper-file').click();
}
async function toggleOnline() {
    online.value = !online.value;
    if (online.value) {
        await nextTick();
        document.getElementById('wallpaper-url')?.focus();
    }
}
async function download() {
    if (busy.value || !address.value) return;
    await wallpaper.add([address.value]);
    if (!state.error) {
        address.value = '';
        online.value = false;
    }
}
</script>

<template>
    <ElDialog :model-value="!!draft" title="壁纸" width="min(584px, 100vw - 28px)"
        align-center append-to-body :before-close="cancel" @closed="$emit('closed')"
        :modal-class="full ? 'wallpaper-full' : ''" :show-close="!full" class="wallpaper-dialog">
        <template #header="{titleId, titleClass}">
            <div class="wallpaper-heading">
                <span :id="titleId" :class="titleClass">壁纸</span>
                <ElButton id="wallpaper-preview" text :icon="FullScreen" :disabled="state.loading || state.saving"
                    :aria-pressed="full" @click="full = !full">{{ full ? '返回设置' : '预览首页' }}</ElButton>
            </div>
        </template>
        <div v-if="draft" class="wallpaper-fields" :inert="state.saving">
            <div class="wallpaper-current">
                <canvas ref="preview" role="img" :aria-label="'壁纸预览 · ' + selected.name"></canvas>
                <div>
                    <strong aria-live="polite">{{ state.loading ? '正在加载…' : selected.name }}</strong>
                    <fieldset>
                        <legend>显示模式</legend>
                        <div class="wallpaper-modes">
                            <label v-for="(label, mode) in modes" :key="mode">
                                <input type="radio" name="wallpaper-mode" :value="mode" :checked="draft.mode === mode"
                                    @change="wallpaper.changeMode(mode)">{{ label }}
                            </label>
                        </div>
                    </fieldset>
                </div>
            </div>
            <section v-for="group in groups" :key="group.name" :aria-label="group.name">
                <div class="wallpaper-row">
                    <h3>{{ group.name }} <small v-if="group.custom">{{ group.items.length }}/{{ libraryLimit }}</small></h3>
                    <div v-if="group.custom" class="wallpaper-add">
                        <input id="wallpaper-file" type="file" multiple hidden
                            accept="image/jpeg,image/png,image/webp,image/gif" @change="files">
                        <ElButton text :icon="Upload" :disabled="busy" @click="pickFiles">本地图片</ElButton>
                        <ElButton text :icon="Link" :disabled="busy" :aria-expanded="online" @click="toggleOnline">在线图片</ElButton>
                    </div>
                    <ElButton v-else-if="draft.rotate" link type="primary" @click="draft.playlist = []">清空勾选</ElButton>
                </div>
                <template v-if="group.custom">
                    <form v-if="online" class="wallpaper-url" @submit.prevent="download">
                        <ElInput id="wallpaper-url" type="url" v-model.trim="address" maxlength="2048"
                            aria-label="在线图片链接" placeholder="https://…" :disabled="busy"/>
                        <ElButton native-type="submit" plain :disabled="!address || busy">加载</ElButton>
                    </form>
                    <p v-if="online || !group.items.length" class="dialog-hint">
                        {{ online ? '请使用允许跨域访问的 HTTPS 图片直链' : '可多选 JPG、PNG、WebP 或 GIF 静态画面，每张不超过 20 MB' }}
                    </p>
                </template>
                <div v-if="group.items.length" class="wallpaper-grid">
                    <div v-for="item in group.items" :key="item.id" class="wallpaper-item">
                        <button type="button" class="wallpaper-choice" :aria-pressed="item.id === draft.selected"
                            :title="item.name" :disabled="state.importing" @click="wallpaper.select(item.id)">
                            <img v-if="group.custom" v-thumbnail="item.thumbnail" alt="">
                            <img v-else-if="item.url" :src="item.url" alt="">
                            <span v-else class="wallpaper-lake"></span>
                            <span class="wallpaper-name">{{ item.name }}</span>
                        </button>
                        <label v-if="draft.rotate" class="wallpaper-check">
                            <input type="checkbox" :aria-label="'轮换 · ' + item.name" :checked="draft.playlist.includes(item.id)"
                                @change="wallpaper.toggle(item.id)">
                        </label>
                        <button v-if="group.custom" type="button" class="wallpaper-remove" :aria-label="'移除 · ' + item.name"
                            :disabled="busy" title="移除壁纸" @click="wallpaper.remove(item.id)"><Close/></button>
                    </div>
                </div>
            </section>
            <div class="wallpaper-cycle">
                <label class="switch-line">自动切换
                    <ElSwitch id="wallpaper-auto" :model-value="draft.rotate" @change="wallpaper.rotate"/>
                </label>
                <div v-if="draft.rotate" class="wallpaper-interval">
                    <span>每隔</span>
                    <ElInput id="wallpaper-interval" type="number" inputmode="numeric" aria-label="切换间隔"
                        :min="1" :max="intervalLimit / draft.unit" :model-value="draft.interval"
                        @input="value => draft.interval = value === '' ? '' : Number(value)"/>
                    <ElSelect id="wallpaper-unit" aria-label="时间单位" v-model="draft.unit">
                        <ElOption :value="1" label="秒"/><ElOption :value="60" label="分钟"/><ElOption :value="3600" label="小时"/>
                    </ElSelect>
                    <span>切换一次</span>
                </div>
                <p class="dialog-hint">{{ draft.rotate ? '按勾选顺序轮换 · 已选 ' + draft.playlist.length + ' 张' : '壁纸和设置仅保存在当前浏览器' }}</p>
            </div>
        </div>
        <template v-if="draft" #footer>
            <p v-if="state.error || invalid" class="nav-error" role="alert">{{ state.error || invalid }}</p>
            <p v-else-if="state.importing" role="status">正在处理图片…</p>
            <ElButton id="wallpaper-reset" text :disabled="busy" @click="wallpaper.reset">恢复默认</ElButton>
            <ElButton :disabled="state.saving" @click="cancel">取消</ElButton>
            <ElButton id="wallpaper-apply" type="primary" :loading="state.saving"
                :disabled="!!invalid || state.importing || state.loading || state.failed" @click="wallpaper.apply">应用</ElButton>
        </template>
    </ElDialog>
</template>
