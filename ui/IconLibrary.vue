<script setup>
import { computed, ref, watch } from 'vue';
import { Icon, iconLoaded, loadIcons } from '@iconify/vue';
import { Search } from '@element-plus/icons-vue';
import { ElInput } from './dialog-elements.js';
import { readIconifyId, searchMenuIcons } from '../lib/nav-menu-icons.js';

defineProps({ selected: String });
defineEmits(['select']);

const suggestions = [
    'lucide:rocket', 'lucide:bot', 'lucide:cpu', 'lucide:terminal', 'lucide:database',
    'lucide:monitor', 'lucide:server', 'lucide:network', 'lucide:palette', 'lucide:camera',
    'lucide:images', 'lucide:gamepad-2', 'lucide:headphones', 'lucide:newspaper', 'lucide:graduation-cap',
    'lucide:languages', 'lucide:shopping-bag', 'lucide:map-pin', 'lucide:coffee', 'lucide:plane',
    'lucide:folder-code', 'lucide:shield-check', 'lucide:mail', 'lucide:wallet',
    'logos:chrome', 'logos:google-icon', 'logos:vue', 'logos:youtube-icon',
    'logos:firefox', 'logos:figma', 'logos:visual-studio-code', 'logos:google-drive',
];
const query = ref('');
const keyword = computed(() => query.value.trim());
const icons = ref([]);
const message = ref('');
const browseUrl = computed(() => {
    const id = readIconifyId(keyword.value);
    if (id) return 'https://icones.js.org/collection/' + id.split(':')[0] + '?icon=' + id;
    return 'https://icones.js.org/collection/all' + (keyword.value ? '?s=' + encodeURIComponent(keyword.value) : '');
});

watch(keyword, (value, _, cleanup) => {
    const controller = new AbortController();
    const {signal} = controller;
    let unsubscribe;
    icons.value = [];
    message.value = '正在加载图标…';
    async function search() {
        const timeout = setTimeout(() => controller.abort('timeout'), 8000);
        try {
            const ids = value ? await searchMenuIcons(value, signal) : suggestions;
            if (signal.aborted) return;
            if (!ids.length) {
                message.value = '没有找到图标，请换个英文关键词或检查图标名';
                return;
            }
            // 按搜索顺序预留位置，图标集分批返回时不移动已可选的按钮。
            icons.value = ids.map(id => ({id, ready: iconLoaded(id)}));
            unsubscribe = loadIcons(ids, (loaded, missing, pending) => {
                if (!pending.length && !loaded.length) {
                    icons.value = [];
                    message.value = '无法加载图标，请检查图标名或网络';
                    return;
                }
                const failed = new Set(missing.map(({prefix, name}) => prefix + ':' + name));
                for (const item of icons.value) {
                    item.ready = iconLoaded(item.id);
                    item.failed = failed.has(item.id);
                }
            });
        } catch {
            if (!signal.aborted || signal.reason === 'timeout') message.value = '图标搜索失败，请稍后重试';
        } finally {
            clearTimeout(timeout);
        }
    }
    const timer = setTimeout(search, value ? 300 : 0);
    cleanup(() => {
        clearTimeout(timer);
        controller.abort();
        unsubscribe?.();
    });
}, {immediate: true});
</script>

<template>
    <div class="icon-search">
        <ElInput v-model="query" aria-label="搜索 Icônes 图标" :prefix-icon="Search" clearable
            placeholder="搜英文或粘贴图标名" maxlength="2048" @keydown.enter.prevent.stop/>
        <a :href="browseUrl" target="_blank" rel="noopener noreferrer">浏览全部 ↗</a>
    </div>
    <div v-if="icons.length" class="icon-results" role="group" aria-label="Icônes 图标">
        <button v-for="{id, ready, failed} in icons" :key="id" type="button" :title="id" :aria-label="id" :disabled="!ready"
            :aria-pressed="selected === id" @click="$emit('select', id)">
            <Icon v-if="ready" :icon="id" mode="style" width="1em" height="1em" aria-hidden="true"/>
            <span v-else-if="failed" title="加载失败">×</span>
            <span v-else aria-label="加载中" class="icon-placeholder"></span>
        </button>
    </div>
    <p v-else class="icon-status" role="status">{{ message }}</p>
</template>
