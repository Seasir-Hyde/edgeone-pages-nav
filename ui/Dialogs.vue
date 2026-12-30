<script setup>
import { computed, inject, nextTick, ref } from 'vue';
import { ElDialog, ElButton, ElInput, ElSelect, ElOption, ElSwitch } from './dialog-elements.js';
import IconPicker from './IconPicker.vue';

const ui = inject('ui');
const actions = inject('actions');
const password = ref('');
const pending = ref(false);
async function submitLogin() {
    if (pending.value || !password.value) return;
    pending.value = true;
    try { await actions.submitLogin(password.value); }
    finally { pending.value = false; }
}
const nameInput = ref();
const urlInput = ref();
const tipsInput = ref();
const iconInput = ref();
const categorySelect = ref();
const categoryName = ref();
const categoryIconPicker = ref();
const categoryTitle = computed(() => {
    const draft = ui.categoryDraft;
    if (draft?.iconOnly) return draft.oldName + ' · 分类图标';
    return draft?.oldName ? '编辑分类' : '新增分类';
});
const fields = {name: nameInput, url: urlInput, tips: tipsInput, icon: iconInput, category: categorySelect};

function fieldAttrs(field) {
    if (ui.editError?.field === field) return {'aria-invalid': 'true', 'aria-describedby': 'bookmark-error'};
    return field === 'url' ? {'aria-describedby': 'url-hint'} : {};
}
function focusOnOpen(input) {
    // 弹窗动画结束前用户可能已开始输入，避免把焦点从当前字段抢走。
    if (document.activeElement?.classList.contains('el-dialog') && !ui.editError) input?.focus();
}
function closeEdit() {
    if (pending.value) return;
    ui.bookmark = null;
    ui.categoryDraft = null;
    ui.editError = null;
}
async function submitEdit() {
    if (pending.value || !ui.canWriteLinks || (!ui.bookmark && !ui.categoryDraft)) return;
    ui.editError = null;
    pending.value = true;
    try {
        if (ui.bookmark) await actions.saveBookmark({...ui.bookmark});
        else if (categoryIconPicker.value?.validate()) await actions.saveCategory();
    } finally {
        pending.value = false;
    }
    if (ui.editError) {
        await nextTick();
        const input = ui.categoryDraft ? categoryName : fields[ui.editError?.field];
        input?.value?.focus();
    }
}
</script>

<template>
    <ElDialog v-model="ui.login" title="身份验证" width="384px" align-center append-to-body
        :close-on-click-modal="false" @closed="password = ''" @opened="$refs.passwordInput?.focus()">
        <form id="password-dialog" @submit.prevent="submitLogin">
            <p class="dialog-hint">请输入管理员密码以继续操作</p>
            <ElInput id="password-input" ref="passwordInput" v-model="password" type="password" placeholder="访问密码"
                autocomplete="current-password" show-password aria-label="管理员密码"/>
        </form>
        <template #footer>
            <ElButton id="password-cancel-btn" @click="ui.login = false">取消</ElButton>
            <ElButton id="password-confirm-btn" type="primary" :loading="pending" @click="submitLogin">确认登录</ElButton>
        </template>
    </ElDialog>

    <ElDialog :model-value="!!ui.bookmark" :title="ui.editingBookmark ? '编辑书签' : '添加书签'" width="460px"
        align-center append-to-body :close-on-click-modal="false" :before-close="closeEdit"
        @opened="focusOnOpen(nameInput)">
        <form v-if="ui.bookmark" id="bookmark-form" class="nav-fields" :inert="pending" @submit.prevent="submitEdit"
            @input="ui.editError = null">
            <label>名称<ElInput id="name-input" ref="nameInput" v-model.trim="ui.bookmark.name" v-bind="fieldAttrs('name')" placeholder="网站名称"/></label>
            <div>
                <label for="url-input">地址</label>
                <ElInput id="url-input" ref="urlInput" v-model.trim="ui.bookmark.url" v-bind="fieldAttrs('url')"
                    inputmode="url" autocapitalize="off" :spellcheck="false" placeholder="https://example.com"/>
                <p v-if="ui.editError?.field === 'url'" id="bookmark-error" class="nav-error" role="alert">{{ ui.editError.message }}</p>
                <p v-else id="url-hint" class="dialog-hint">支持 https:// 和 http://，省略协议时会询问是否补全 HTTPS。</p>
            </div>
            <label>描述<ElInput id="tips-input" ref="tipsInput" v-model.trim="ui.bookmark.tips" v-bind="fieldAttrs('tips')" placeholder="简短的描述"/></label>
            <label>图标 URL<ElInput id="icon-input" ref="iconInput" v-model.trim="ui.bookmark.icon" v-bind="fieldAttrs('icon')" placeholder="留空自动获取"/></label>
            <div><label for="category-select">分类</label>
                <ElSelect id="category-select" ref="categorySelect" v-model="ui.bookmark.category" v-bind="fieldAttrs('category')"
                    placeholder="请选择分类" @change="ui.editError = null">
                    <ElOption v-for="name in ui.names" :key="name" :label="name" :value="name"/>
                </ElSelect>
            </div>
            <label class="switch-line">设为私密链接（仅登录可见）<ElSwitch id="private-checkbox" v-model="ui.bookmark.isPrivate"/></label>
            <p v-if="ui.editError && ui.editError.field !== 'url'" id="bookmark-error" class="nav-error" role="alert">{{ ui.editError.message }}</p>
        </form>
        <template #footer>
            <ElButton id="dialog-cancel-btn" :disabled="pending" @click="closeEdit">取消</ElButton>
            <ElButton id="dialog-confirm-btn" type="primary" :disabled="!ui.canWriteLinks" :loading="pending" @click="submitEdit">确定</ElButton>
        </template>
    </ElDialog>

    <ElDialog :model-value="!!ui.categoryDraft" :title="categoryTitle"
        width="540px" align-center append-to-body :close-on-click-modal="false" :before-close="closeEdit"
        @opened="focusOnOpen(categoryName)">
        <form v-if="ui.categoryDraft" id="category-form" class="nav-fields" :inert="pending" @submit.prevent="submitEdit">
            <ElInput v-if="!ui.categoryDraft.iconOnly" ref="categoryName" v-model="ui.categoryDraft.name" placeholder="输入分类名称" aria-label="分类名称"
                :aria-invalid="!!ui.editError" :aria-describedby="ui.editError ? 'category-error' : undefined" @input="ui.editError = null"/>
            <fieldset>
                <legend v-if="!ui.categoryDraft.iconOnly">分类图标</legend>
                <p v-if="ui.categoryDraft.oldName && !ui.ungrouped.includes(ui.categoryDraft.oldName)" class="dialog-hint">
                    此图标在分类移出所有一级菜单后显示。菜单内的图标请在对应的一级菜单中修改。
                </p>
                <IconPicker v-model="ui.categoryDraft.icon" ref="categoryIconPicker" @update:model-value="ui.editError = null"/>
            </fieldset>
            <p v-if="ui.editError" id="category-error" class="nav-error" role="alert">{{ ui.editError.message }}</p>
        </form>
        <template #footer>
            <ElButton :disabled="pending" @click="closeEdit">取消</ElButton>
            <ElButton type="primary" :disabled="!ui.canWriteLinks" :loading="pending" @click="submitEdit">保存</ElButton>
        </template>
    </ElDialog>

    <ElDialog v-model="ui.sort" title="拖动调整分类顺序" width="340px" align-center append-to-body @open-auto-focus="actions.renderSort">
        <div id="category-sort-list"></div>
    </ElDialog>
</template>
