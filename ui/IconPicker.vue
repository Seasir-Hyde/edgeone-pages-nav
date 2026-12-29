<script setup>
import { computed, ref, watch } from 'vue';
import { iconLoaded } from '@iconify/vue';
import { ElInput, ElButton } from './dialog-elements.js';
import { menuIcons, customIconType, isIconifyId } from '../lib/nav-menus.js';
import { readIconifyId, resizeMenuImage } from '../lib/nav-menu-icons.js';
import IconLibrary from './IconLibrary.vue';
import MenuIcon from './MenuIcon.vue';

const icon = defineModel({ type: String, required: true });
const original = icon.value;
const library = ref(isIconifyId(original));
const busy = ref(false);
const error = ref('');
const preview = ref('');
const custom = computed(() => !Object.hasOwn(menuIcons, icon.value));
const uploaded = computed(() => icon.value.startsWith('data:'));
const draft = ref(custom.value && !uploaded.value ? icon.value : '');

function choose(value) {
    icon.value = value;
    draft.value = isIconifyId(value) ? value : '';
}
function input(value) {
    const id = readIconifyId(value);
    if (id) draft.value = id;
    icon.value = id || value.trim();
}
function previewFailed() {
    error.value = isIconifyId(preview.value) ? '无法加载图标，请检查图标名或网络' : '图片加载失败，将显示默认图标';
}
watch(icon, (value, _, cleanup) => {
    error.value = '';
    preview.value = '';
    if (!custom.value) return;
    const type = customIconType(value);
    if (type === 'iconify' && iconLoaded(value)) preview.value = value;
    else if (type === 'iconify' || (type === 'image' && !uploaded.value)) {
        const timer = setTimeout(() => { preview.value = value; }, 350);
        cleanup(() => clearTimeout(timer));
    } else if (type) preview.value = value;
}, {immediate:true});

async function upload(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = '';
    if (file.size > 5 * 1024 * 1024) {
        error.value = '请选择不超过 5 MB 的图片';
        return;
    }
    busy.value = true;
    try {
        choose(await resizeMenuImage(file));
    } catch {
        error.value = '无法读取图片，请更换图片重试';
    } finally {
        busy.value = false;
    }
}
function validate() {
    if (busy.value) return false;
    if (icon.value !== original && isIconifyId(icon.value) && !iconLoaded(icon.value)) {
        error.value ||= '请等待图标加载完成后再保存';
        return false;
    }
    if (!custom.value || customIconType(icon.value)) return true;
    error.value = '请输入图标名（如 mdi:github）、表情、单字或有效的 HTTP(S) 图片网址，或上传图片';
    return false;
}
defineExpose({ validate });
</script>

<template>
    <div class="icon-sources" role="group" aria-label="图标来源" :inert="busy">
        <button type="button" :aria-pressed="!library" @click="library = false">内置图标</button>
        <button type="button" :aria-pressed="library" @click="library = true">Icônes 图标库</button>
    </div>
    <div v-if="library" :inert="busy">
        <IconLibrary :selected="icon" @select="choose"/>
    </div>
    <div v-else class="menu-presets" :inert="busy">
        <ElButton v-for="([name], key) in menuIcons" :key="key" :type="icon === key ? 'primary' : 'default'"
            :aria-pressed="icon === key" plain @click="choose(key)">
            <MenuIcon :icon="key"/>{{ name }}
        </ElButton>
    </div>
    <div class="menu-custom">
        <ElInput v-model="draft" aria-label="自定义图标" maxlength="2048" :disabled="busy"
            :placeholder="uploaded ? '已选择本地图片' : '图标名、表情、单字或图片网址'" @input="input">
            <template v-if="preview" #prefix>
                <MenuIcon :icon="preview" @load="error = ''" @error="previewFailed"/>
            </template>
        </ElInput>
        <input ref="file" type="file" accept="image/*" hidden @change="upload">
        <ElButton :loading="busy" @click="$refs.file.click()">上传图片</ElButton>
    </div>
    <p v-if="error" class="nav-error" role="alert">{{ error }}</p>
</template>
