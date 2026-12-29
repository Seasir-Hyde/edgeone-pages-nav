<script setup>
import { computed, nextTick, ref } from 'vue';
import { ArrowDown } from '@element-plus/icons-vue';
import { ElButton, ElIcon } from './elements.js';

const props = defineProps({ name: String, label: String, icon: Object });
const active = defineModel(String);
const expanded = computed(() => active.value === props.name);
const group = ref();

async function toggle() {
    active.value = expanded.value ? '' : props.name;
    await nextTick();
    // 横屏时菜单可能需要滚动，展开后让子项跟着标题进入可视区。
    group.value.scrollIntoView({block: 'nearest'});
}
</script>

<template>
    <div ref="group" class="settings-group" :class="{'is-open': expanded}">
        <ElButton :id="name + '-toggle'" text :icon="icon" :aria-expanded="expanded"
            :aria-controls="name" @click="toggle">
            {{ label }} <ElIcon class="settings-caret"><ArrowDown/></ElIcon>
        </ElButton>
        <div v-show="expanded" :id="name" class="settings-children" role="group" :aria-labelledby="name + '-toggle'">
            <slot/>
        </div>
    </div>
</template>
