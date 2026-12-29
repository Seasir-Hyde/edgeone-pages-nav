<script setup>
import { inject } from 'vue';
import { ElButton, ElDialog, ElInput } from './dialog-elements.js';
import { Download, Upload } from '@element-plus/icons-vue';

const { theme } = inject('ui');
const actions = inject('actions');
</script>

<template>
    <ElDialog v-model="theme.open" title="主题皮肤" width="680px" align-center append-to-body
        class="nav-themes" @open-auto-focus="actions.refreshTheme">
        <div id="theme-status-bar"></div>
        <div class="theme-heading"><h4>推荐主题</h4><span id="theme-kind-toggle"></span></div>
        <p id="theme-guide" class="dialog-hint"></p>
        <div id="theme-grid" class="grid grid-cols-2 sm:grid-cols-3 gap-3"></div>
        <div class="theme-tools">
            <h4>tweakcn 主题</h4>
            <div class="theme-source">
                <ElInput id="theme-input" v-model="theme.source" aria-label="tweakcn 主题" placeholder="粘贴主题 ID 或完整链接" @keyup.enter="actions.applyTheme" />
                <ElButton type="primary" @click="actions.applyTheme">应用</ElButton>
            </div>
            <p id="theme-status" class="hidden"></p>
            <a href="https://tweakcn.com/community" target="_blank" rel="noopener">更多主题 · tweakcn.com/community ↗</a>
        </div>
        <p id="theme-json-entry-status" class="hidden"></p>
        <template #footer>
            <ElButton :icon="Download" @click="actions.exportTheme">导出主题</ElButton>
            <ElButton :icon="Upload" @click="actions.importTheme">导入主题</ElButton>
        </template>
    </ElDialog>

    <ElDialog v-model="theme.exporting" title="导出主题" width="500px" align-center append-to-body>
        <ElInput id="theme-export-text" type="textarea" :rows="8" :model-value="theme.output"
            aria-label="主题 JSON" readonly :spellcheck="false" />
        <p id="theme-export-status" class="hidden"></p>
        <template #footer>
            <ElButton @click="actions.copyTheme">复制 JSON</ElButton>
            <ElButton type="primary" @click="actions.downloadTheme">下载文件</ElButton>
        </template>
    </ElDialog>

    <ElDialog v-model="theme.importing" title="导入主题" width="500px" align-center append-to-body
        :close-on-click-modal="false" @close="actions.resetImport">
        <ElInput id="theme-import-text" v-model="theme.input" type="textarea" :rows="8" :spellcheck="false"
            aria-label="主题 JSON" placeholder="粘贴主题 JSON 数据，或点击下方「选择文件」" @input="actions.resetImport"/>
        <p class="dialog-hint">导入将覆盖当前主题，应用后可点「回退上一套」撤销。</p>
        <p id="theme-import-status" class="hidden" role="status"></p>
        <input type="file" id="theme-import-file" accept=".json,application/json" hidden>
        <template #footer>
            <ElButton @click="actions.pickTheme">选择文件</ElButton>
            <ElButton id="theme-import-apply-btn" :type="theme.ready ? 'danger' : 'primary'" @click="actions.applyImport">
                {{ theme.ready ? '确认覆盖导入' : '应用' }}
            </ElButton>
        </template>
    </ElDialog>
</template>
