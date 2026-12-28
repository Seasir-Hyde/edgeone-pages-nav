<script setup>
import { computed, ref, watch } from 'vue';
import { customIconType, menuIcons } from '../lib/nav-menus.js';

const props = defineProps({ icon: String, fallback: { type: String, default: 'folder' } });
const failed = ref(false);
const type = computed(() => Object.hasOwn(menuIcons, props.icon) ? 'builtin' : customIconType(props.icon));
watch(() => props.icon, () => { failed.value = false; });
defineEmits(['error']);
</script>

<template>
    <img v-if="type === 'image' && !failed" class="menu-item-icon" alt="" draggable="false"
         referrerpolicy="no-referrer" :src="icon" @error="failed = true; $emit('error')">
    <span v-else-if="type === 'text'" class="menu-item-icon" aria-hidden="true">{{ icon }}</span>
    <svg v-else class="menu-item-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path :d="menuIcons[type === 'builtin' ? icon : fallback][1]" />
    </svg>
</template>
