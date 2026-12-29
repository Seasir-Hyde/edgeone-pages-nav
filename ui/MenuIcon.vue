<script setup>
import { computed, ref, watch } from 'vue';
import { Icon, iconLoaded, loadIcons } from '@iconify/vue';
import { customIconType, menuIcons } from '../lib/nav-menus.js';

const props = defineProps({ icon: String, fallback: { type: String, default: 'folder' } });
const emit = defineEmits(['error', 'load']);
const failed = ref(false);
const ready = ref(false);
const type = computed(() => Object.hasOwn(menuIcons, props.icon) ? 'builtin' : customIconType(props.icon));
// 等待和失败时沿用菜单 / 分类的默认图标，切换图标时取消旧回调。
watch(() => props.icon, (id, _, cleanup) => {
    failed.value = false;
    ready.value = type.value === 'iconify' && iconLoaded(id);
    if (type.value !== 'iconify' || ready.value) return;
    cleanup(loadIcons([id], loaded => {
        if (loaded.length) {
            ready.value = true;
            emit('load');
        }
        else emit('error');
    }));
}, {immediate: true});
</script>

<template>
    <Icon v-if="ready" :icon="icon" mode="style" class="menu-item-icon" width="1em" height="1em" aria-hidden="true"/>
    <img v-else-if="type === 'image' && !failed" class="menu-item-icon" alt="" draggable="false"
         referrerpolicy="no-referrer" :src="icon" @error="failed = true; $emit('error')">
    <span v-else-if="type === 'text'" class="menu-item-icon" aria-hidden="true">{{ icon }}</span>
    <svg v-else class="menu-item-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path :d="menuIcons[type === 'builtin' ? icon : fallback][1]" />
    </svg>
</template>
