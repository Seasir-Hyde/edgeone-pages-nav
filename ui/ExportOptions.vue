<script setup>
import { exportFormats } from '../lib/nav-export.js';

const format = defineModel({ type: String, required: true });
</script>

<template>
    <fieldset class="export-formats">
        <legend>文件格式</legend>
        <label v-for="option in exportFormats" :key="option.value">
            <input v-model="format" type="radio" name="export-format" :value="option.value">
            <strong>{{ option.value.toUpperCase() }}</strong>
            <span>{{ option.description }}</span>
        </label>
    </fieldset>
    <p class="dialog-hint" aria-live="polite">
        {{ format === 'html' ? '隐藏分类和私密书签在浏览器中均可见。HTML 不保留菜单和隐私设置。' : '文件包含隐藏分类和私密书签，请妥善保管。' }}
    </p>
</template>
