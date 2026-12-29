<script setup>
import { computed, inject, ref, watch } from 'vue';
import { ElDialog, ElInput, ElSelect, ElOption, ElCheckbox, ElButton } from './dialog-elements.js';
import IconPicker from './IconPicker.vue';
import MenuIcon from './MenuIcon.vue';

const ui = inject('ui');
const actions = inject('actions');
const editor = computed(() => ui.editor);
const child = ref(null);
const picker = ref();
const childPicker = ref();

watch(editor, () => { child.value = null; });
function saveChild() {
    if (!childPicker.value.validate()) return;
    const row = child.value.row;
    row.checked = true;
    row.icon = child.value.icon;
    child.value = null;
}
function close() {
    if (!editor.value?.busy) ui.editor = null;
}
function submit() {
    if (picker.value.validate()) actions.saveMenu(false);
}
function remove() {
    if (editor.value.deleting) actions.saveMenu(true);
    else editor.value.deleting = true;
}
</script>

<template>
    <ElDialog :model-value="!!editor" :title="editor?.id ? '编辑一级菜单' : '新建一级菜单'"
        width="580px" align-center append-to-body :close-on-click-modal="false" :before-close="close"
        @opened="$refs.nameInput?.focus()">
        <form v-if="editor" id="menu-form" class="nav-fields" :inert="editor.busy" @submit.prevent="submit">
            <div class="menu-fields">
                <label>菜单名称<ElInput ref="nameInput" id="menu-name" v-model="editor.name" maxlength="32" placeholder="输入菜单名称"/></label>
                <div><label for="menu-position">显示顺序</label>
                    <ElSelect v-model="editor.position" id="menu-position">
                        <ElOption v-for="i in editor.count" :key="i" :value="i-1" :label="'第 ' + i + ' 个'"/>
                    </ElSelect>
                </div>
            </div>
            <fieldset id="menu-icons">
                <legend>菜单图标</legend>
                <IconPicker v-model="editor.icon" ref="picker"/>
            </fieldset>
            <fieldset>
                <legend>关联书签分类</legend>
                <div v-if="editor.rows.length" id="menu-children">
                    <div v-for="row in editor.rows" :key="row.name" class="menu-child-option">
                        <ElCheckbox v-model="row.checked" :title="row.name">
                            <MenuIcon :icon="row.icon" fallback="bookmark"/>{{ row.name }}
                        </ElCheckbox>
                        <ElButton link type="primary" :aria-label="'更换分类图标：' + row.name"
                            @click="child = { row, icon: row.icon }">换图标</ElButton>
                    </div>
                </div>
                <p v-else class="dialog-hint">暂无书签分类，请先新建分类</p>
            </fieldset>
            <p v-if="editor.deleting" class="nav-error" role="alert">仅删除菜单，保留所有分类和书签。再次点击确认删除。</p>
            <p v-if="editor.error" id="menu-error" class="nav-error" role="alert">{{ editor.error }}</p>
        </form>
        <template #footer v-if="editor">
            <ElButton v-if="editor.id" id="menu-delete" type="danger" plain :disabled="editor.busy" @click="remove">
                {{ editor.deleting ? '确认删除' : '删除菜单' }}
            </ElButton>
            <ElButton id="menu-cancel" :disabled="editor.busy" @click="close">取消</ElButton>
            <ElButton id="menu-save" type="primary" :loading="editor.busy" @click="submit">保存</ElButton>
        </template>
    </ElDialog>

    <ElDialog :model-value="!!child" :title="(child?.row.name || '') + ' · 分类图标'" width="540px"
        align-center append-to-body :close-on-click-modal="false" @update:model-value="child = null">
        <form v-if="child" id="child-icon-form" @submit.prevent="saveChild">
            <IconPicker v-model="child.icon" ref="childPicker"/>
        </form>
        <template #footer>
            <ElButton id="child-icon-cancel" @click="child = null">取消</ElButton>
            <ElButton type="primary" @click="saveChild">确定</ElButton>
        </template>
    </ElDialog>
</template>
