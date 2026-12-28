<script setup>
import { inject, ref } from 'vue';
import { ElDialog, ElButton, ElInput, ElSelect, ElOption, ElSwitch } from './elements.js';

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
async function saveBookmark() {
    if (pending.value || !ui.bookmark) return;
    pending.value = true;
    try { await actions.saveBookmark({...ui.bookmark}); }
    finally { pending.value = false; }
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
        align-center append-to-body :close-on-click-modal="false" @update:model-value="ui.bookmark = null"
        @opened="$refs.nameInput?.focus()">
        <form v-if="ui.bookmark" id="bookmark-form" class="nav-fields" @submit.prevent="saveBookmark">
            <label>名称<ElInput id="name-input" ref="nameInput" v-model.trim="ui.bookmark.name" placeholder="网站名称"/></label>
            <label>地址<ElInput id="url-input" v-model.trim="ui.bookmark.url" placeholder="https://..."/></label>
            <label>描述<ElInput id="tips-input" v-model.trim="ui.bookmark.tips" placeholder="简短的描述"/></label>
            <label>图标 URL<ElInput id="icon-input" v-model.trim="ui.bookmark.icon" placeholder="留空自动获取"/></label>
            <div><label for="category-select">分类</label>
                <ElSelect id="category-select" v-model="ui.bookmark.category" placeholder="请选择分类">
                    <ElOption v-for="name in ui.names" :key="name" :label="name" :value="name"/>
                </ElSelect>
            </div>
            <label class="switch-line">设为私密链接（仅登录可见）<ElSwitch id="private-checkbox" v-model="ui.bookmark.isPrivate"/></label>
        </form>
        <template #footer>
            <ElButton id="dialog-cancel-btn" @click="ui.bookmark = null">取消</ElButton>
            <ElButton id="dialog-confirm-btn" type="primary" :loading="pending" @click="saveBookmark">确定</ElButton>
        </template>
    </ElDialog>

    <ElDialog v-model="ui.sort" title="拖动调整分类顺序" width="340px" align-center append-to-body @open="actions.renderSort">
        <div id="category-sort-list"></div>
    </ElDialog>
</template>
