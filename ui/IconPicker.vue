<script setup>
import { computed, ref, watch } from 'vue';
import { ElInput, ElButton } from './dialog-elements.js';
import { menuIcons, customIconType } from '../lib/nav-menus.js';
import { resizeMenuImage } from '../lib/nav-menu-icons.js';
import MenuIcon from './MenuIcon.vue';

const icon = defineModel({ type: String, required: true });
const busy = ref(false);
const error = ref('');
const preview = ref('');
const custom = computed(() => !Object.hasOwn(menuIcons, icon.value));
const uploaded = computed(() => icon.value.startsWith('data:'));
const draft = ref(custom.value && !uploaded.value ? icon.value : '');

watch(icon, (value, _, cleanup) => {
    error.value = '';
    preview.value = '';
    if (!custom.value) return;
    const type = customIconType(value);
    if (type === 'image' && !uploaded.value) {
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
        icon.value = await resizeMenuImage(file);
        draft.value = '';
    } catch {
        error.value = '无法读取图片，请更换图片重试';
    } finally {
        busy.value = false;
    }
}
function validate() {
    if (busy.value) return false;
    if (!custom.value || customIconType(icon.value)) return true;
    error.value = '请输入一个表情、单字或有效的 HTTP(S) 图片网址，或上传图片';
    return false;
}
defineExpose({ validate });
</script>

<template>
    <div class="menu-presets" :inert="busy">
        <ElButton v-for="([name], key) in menuIcons" :key="key" :type="icon === key ? 'primary' : 'default'"
            :aria-pressed="icon === key" plain @click="icon = key">
            <MenuIcon :icon="key"/>{{ name }}
        </ElButton>
    </div>
    <div class="menu-custom">
        <ElInput v-model="draft" aria-label="自定义图标" maxlength="2048" :disabled="busy"
            :placeholder="uploaded ? '已选择本地图片' : '表情、单字或图片网址'" @input="value => icon = value.trim()">
            <template v-if="preview" #prefix>
                <MenuIcon :icon="preview" @error="error = '图片加载失败，将显示默认图标'"/>
            </template>
        </ElInput>
        <input ref="file" type="file" accept="image/*" hidden @change="upload">
        <ElButton :loading="busy" @click="$refs.file.click()">上传图片</ElButton>
    </div>
    <p v-if="error" class="nav-error" role="alert">{{ error }}</p>
</template>
