<script setup>
import { computed, inject, nextTick, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import { ElButton, ElIcon, ElMenu, ElMenuItem, ElSubMenu, ElPopover, ElSwitch } from './elements.js';
import { ArrowDown, Brush, Close, Download, Edit, Expand, Files, Fold, Grid, Link, Lock, MagicStick,
    Operation, Picture, Plus, Search, Sort, SwitchButton, Upload, User } from '@element-plus/icons-vue';
import MenuIcon from './MenuIcon.vue';
import { UNGROUPED_CATEGORY_ICON } from '../lib/nav-menus.js';
import SettingsGroup from './SettingsGroup.vue';
import logo from '../assets/hyed.svg';

const ui = inject('ui');
const actions = inject('actions');
const settingsGroup = ref('');
const settingsPopper = {modifiers: [{name: 'preventOverflow', options: {padding: 12}}]};
const dialogs = shallowRef();
const categoryMenu = ref();
const categoryList = ref();
const showScrollHint = ref(false);
const mobileScreen = matchMedia('(width < 768px)');
const touchScreen = matchMedia('(hover: none), (pointer: coarse)');
const mobile = ref(mobileScreen.matches);
const touch = ref(touchScreen.matches);
// 手机始终使用抽屉，平板只在开启自动隐藏后使用抽屉。
const drawerMode = computed(() => mobile.value || (touch.value && ui.layout.autoHideSidebar));
const drawerOpen = ref(false);
const compact = computed(() => !drawerMode.value && ui.collapsed);
const expanded = computed(() => drawerMode.value ? drawerOpen.value : !ui.collapsed);
const toggleLabel = computed(() => expanded.value ? '收起侧边栏菜单' : '展开侧边栏菜单');

function updateScrollHint() {
    const el = categoryMenu.value;
    showScrollHint.value = mobile.value && drawerOpen.value && el.scrollHeight - el.clientHeight - el.scrollTop > 1;
}
watch(() => mobile.value && drawerOpen.value, (open, _, onCleanup) => {
    if (!open) {
        showScrollHint.value = false;
        return;
    }
    // 分组展开会改变列表高度，旋转屏幕会改变可视高度。
    const observer = new ResizeObserver(updateScrollHint);
    observer.observe(categoryMenu.value);
    observer.observe(categoryList.value);
    onCleanup(() => observer.disconnect());
    updateScrollHint();
}, {flush: 'post'});

function scrollCategories() {
    const el = categoryMenu.value;
    el.scrollBy(0, Math.max(1, el.clientHeight - 44));
}

// 只在首次需要窗口时挂载，之后保留组件以便关闭动画、焦点恢复及再次打开。
const stopLoading = watch(() => Boolean(ui.login || ui.bookmark || ui.categoryDraft || ui.editor || ui.sort || ui.theme?.open
    || ui.appearanceOpen || ui.layoutOpen || actions.wallpaper?.state.draft), async open => {
    if (!open) return;
    const tools = await actions.loadDialogs();
    if (tools) {
        dialogs.value = tools.default;
        stopLoading();
    } else {
        ui.login = ui.sort = ui.theme.open = ui.appearanceOpen = ui.layoutOpen = false;
        ui.bookmark = ui.categoryDraft = ui.editor = null;
        if (actions.wallpaper.state.draft) actions.wallpaper.close();
        focusSettings();
    }
});

function setDrawer(open) {
    drawerOpen.value = open;
    ui.settings = false;
    if (open) actions.closeSearchMenu();
    for (const el of document.querySelectorAll('.nav-hero, .nav-main')) el.inert = open;
    nextTick(() => {
        const target = open ? '#category-all, #profile-menu-toggle' : '#category-menu-toggle';
        document.querySelector(target)?.focus({preventScroll:true});
    });
}
function switchScreen() {
    mobile.value = mobileScreen.matches;
    touch.value = touchScreen.matches;
    ui.settings = false;
}
watch(drawerMode, enabled => {
    document.documentElement.classList.toggle('sidebar-drawer', enabled);
    if (!enabled && drawerOpen.value) setDrawer(false);
}, {immediate: true});
function select(name) {
    if (drawerOpen.value) setDrawer(false);
    actions.select(name);
}
function focusSettings() {
    const id = drawerMode.value && !drawerOpen.value ? 'category-menu-toggle' : 'profile-menu-toggle';
    document.getElementById(id)?.focus();
}
function dismiss(event) {
    if (ui.settings && !event.target.closest('#profile-menu-toggle, .nav-settings')) ui.settings = false;
}
function escape(event) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    if (ui.settings) {
        event.preventDefault();
        ui.settings = false;
        focusSettings();
    } else if (drawerOpen.value && !event.target.closest('.el-overlay')) {
        event.preventDefault();
        setDrawer(false);
    }
}
watch(() => ui.settings, open => {
    if (!open) return;
    settingsGroup.value = '';
    actions.closeSearchMenu();
    nextTick(() => document.querySelector('#profile-menu button')?.focus());
});
onMounted(() => {
    mobileScreen.addEventListener('change', switchScreen);
    touchScreen.addEventListener('change', switchScreen);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
});
onUnmounted(() => {
    mobileScreen.removeEventListener('change', switchScreen);
    touchScreen.removeEventListener('change', switchScreen);
    document.documentElement.classList.remove('sidebar-drawer');
    if (drawerOpen.value) setDrawer(false);
    document.removeEventListener('pointerdown', dismiss);
    document.removeEventListener('keydown', escape);
});
function run(action) {
    ui.settings = false;
    if (drawerOpen.value) setDrawer(false);
    action();
}
function expand(group) {
    ui.expanded = group.id;
    actions.collapse(false);
    nextTick(() => document.querySelector('.el-sub-menu.is-opened')?.focus());
}
function handleMenuKey(event) {
    if (event.defaultPrevented) return;
    // Element Plus 的垂直菜单项是 li，分组的点击事件绑定在标题上。
    if (['Enter', ' '].includes(event.key) && event.target.matches('[role="menuitem"]')) {
        event.preventDefault();
        if (!event.repeat) (event.target.querySelector(':scope > .el-sub-menu__title') ?? event.target).click();
        return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const items = [...event.currentTarget.querySelectorAll('[role="menuitem"], button:enabled, input:enabled')]
        .filter(el => el.getClientRects().length && !el.closest('.is-disabled'));
    const current = items.indexOf(event.target);
    if (current < 0) return;
    event.preventDefault();
    const step = event.key === 'ArrowUp' ? -1 : 1;
    const index = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (current + step + items.length) % items.length;
    items[index].focus();
}
</script>

<template>
    <Teleport to="#nav-tools">
        <ElButton id="login-Btn" text :icon="ui.loggedIn ? SwitchButton : User"
            :aria-label="ui.loggedIn ? '退出登录' : '登录'" @click="run(actions.login)" />
    </Teleport>
    <div v-if="drawerMode" class="category-backdrop" :class="{'is-open': drawerOpen}"
        aria-hidden="true" @click="setDrawer(false)"></div>
    <aside id="category-drawer" class="category-drawer-panel" :class="{compact, 'is-open': drawerOpen, 'settings-open': ui.settings}"
        :inert="drawerMode && !drawerOpen" aria-label="网站导航">
        <div class="category-brand-row">
            <a class="nav-brand" href="/" aria-label="Hyed导航 · 返回首页">
                <img :src="logo" width="36" height="36" alt="">
                <span v-if="!compact">Hyed导航</span>
            </a>
            <ElButton v-if="ui.editing && !compact && ui.names.length > 1" id="category-sort-toggle"
                text :icon="Sort" title="调整分类顺序" aria-label="调整分类顺序" @click="ui.sort = true" />
            <ElButton v-if="mobile" id="category-drawer-close" text :icon="Close"
                aria-label="收起侧边栏菜单" @click="setDrawer(false)" />
        </div>
        <nav id="category-menu" ref="categoryMenu" class="category-dock" aria-label="书签分类"
            @keydown="handleMenuKey" @scroll.passive="updateScrollHint">
            <div ref="categoryList">
                <ElMenu :key="compact + ':' + ui.editing + ':' + ui.groups.map(g => g.id).join(',')"
                    :collapse="compact" :collapse-transition="false" unique-opened
                    :default-openeds="ui.expanded ? [ui.expanded] : []"
                    @open="id => ui.expanded = id" @close="() => ui.expanded = null">
                    <ElMenuItem v-if="ui.names.length" id="category-all" index="all:" tabindex="0" title="全部书签"
                        :aria-current="ui.selected === actions.all ? 'true' : undefined" @click="select(actions.all)">
                        <MenuIcon icon="bookmark" /><span v-if="!compact">全部书签</span>
                    </ElMenuItem>
                    <template v-for="group in ui.groups" :key="group.id">
                        <ElMenuItem v-if="compact" :index="group.id" :title="group.name" tabindex="0"
                            :aria-label="group.name" :aria-current="group.children.includes(ui.selected) ? 'true' : undefined" @click="expand(group)">
                            <MenuIcon :icon="group.icon" />
                        </ElMenuItem>
                        <ElSubMenu v-else :index="group.id" :data-menu-id="group.id" tabindex="0" :aria-label="group.name">
                            <template #title>
                                <MenuIcon :icon="group.icon" />
                                <span class="menu-title" :title="group.name">{{ group.name }}</span>
                                <ElButton v-if="ui.editing" class="menu-edit" text :icon="Edit" title="编辑一级菜单"
                                    :aria-label="'编辑一级菜单：' + group.name" @click.stop="actions.editMenu(group.id)" @keydown.stop />
                            </template>
                            <ElMenuItem v-for="name in group.children" :key="name" :index="group.id + ':' + name"
                                :data-target="name" :title="name" tabindex="0" :aria-current="ui.selected === name ? 'true' : undefined" @click="select(name)">
                                <MenuIcon :icon="group.childIcons?.[name]" fallback="bookmark"/>
                                <span class="menu-title">{{ name }}</span>
                            </ElMenuItem>
                            <ElMenuItem v-if="!group.children.length" disabled :index="'empty:' + group.id">
                                {{ ui.editing ? '点击铅笔关联分类' : '暂无可用分类' }}
                            </ElMenuItem>
                        </ElSubMenu>
                    </template>
                    <ElMenuItem v-for="name in ui.ungrouped" :key="name" :index="'other:' + name" tabindex="0"
                        :title="name" :aria-label="name" :aria-current="ui.selected === name ? 'true' : undefined" @click="select(name)">
                        <MenuIcon :icon="ui.ungroupedIcons[name] || UNGROUPED_CATEGORY_ICON" />
                        <span v-if="!compact" class="menu-title">{{ name }}</span>
                        <ElButton v-if="ui.editing && !compact" class="menu-edit" text :icon="Edit" title="更换分类图标"
                            :aria-label="'更换分类图标：' + name" @click.stop="actions.editCategoryIcon(name)" @keydown.stop />
                    </ElMenuItem>
                </ElMenu>
                <ElButton v-if="ui.editing && !compact" id="menu-add" :icon="Plus" plain @click="actions.editMenu(null)">新建一级菜单</ElButton>
            </div>
        </nav>
        <div class="category-footer">
            <button v-if="showScrollHint" id="category-scroll-hint" type="button"
                aria-controls="category-menu" aria-label="向下查看更多分类" @click="scrollCategories">
                <ElIcon aria-hidden="true"><ArrowDown/></ElIcon>
                <span><span class="hint-prefix">向下查看</span>更多分类</span>
            </button>
            <ElPopover role="dialog" aria-label="设置" :placement="drawerMode ? 'top-end' : 'top-start'" :visible="ui.settings"
                popper-class="nav-settings" :popper-options="settingsPopper" :width="272" :offset="10" :show-arrow="false"
                :persistent="true" :teleported="true" @before-leave="ui.settings = false">
                <template #reference>
                    <ElButton id="profile-menu-toggle" text aria-label="设置菜单" title="设置" @click="ui.settings = !ui.settings">
                        <template #icon>
                            <svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24">
                                <path fill="currentColor" d="m12 1l9.5 5.5v11L12 23l-9.5-5.5v-11zm0 2.311L4.5 7.653v8.694l7.5 4.342l7.5-4.342V7.653zM12 16a4 4 0 1 1 0-8a4 4 0 0 1 0 8m0-2a2 2 0 1 0 0-4a2 2 0 0 0 0 4"/>
                            </svg>
                        </template>
                    </ElButton>
                </template>
                <div id="profile-dropdown">
                    <div id="profile-menu" @keydown="handleMenuKey">
                        <SettingsGroup v-model="settingsGroup" name="settings-personalization" label="个性化" :icon="MagicStick">
                            <ElButton id="appearance-toggle" text :icon="Operation" @click="run(() => ui.appearanceOpen = true)">首页外观</ElButton>
                            <ElButton id="wallpaper-toggle" text :icon="Picture" :disabled="!actions.wallpaper?.state.ready"
                                @click="run(actions.wallpaper.open)">壁纸</ElButton>
                            <ElButton id="theme-menu-btn" text :icon="Brush" @click="run(actions.openTheme)">主题皮肤</ElButton>
                        </SettingsGroup>
                        <ElButton id="layout-config-toggle" text :icon="Grid" @click="run(() => ui.layoutOpen = true)">系统布局</ElButton>
                        <label>
                            <ElIcon><Search/></ElIcon>记住搜索引擎
                            <ElSwitch id="save-preference-checkbox" :model-value="ui.remember" @change="actions.remember"
                                @keydown.space.prevent="!$event.repeat && actions.remember(!ui.remember)"/>
                        </label>
                        <hr>
                        <ElButton id="edit-mode-btn" text :icon="ui.editing ? Close : ui.loggedIn ? Edit : Lock"
                            :disabled="ui.loggedIn && !ui.canWriteLinks"
                            @click="run(actions.toggleEdit)">{{ ui.editing ? '退出编辑' : ui.loggedIn ? '进入编辑模式' : '编辑模式 (需登录)' }}</ElButton>
                        <template v-if="ui.loggedIn">
                            <ElButton id="check-all-btn" text :icon="Link" @click="actions.checkAll">一键检测 <small>{{ ui.checkStatus }}</small></ElButton>
                            <SettingsGroup v-model="settingsGroup" name="settings-config" label="配置管理" :icon="Files">
                                <ElButton text :icon="Upload" @click="run(actions.exportData)">导出配置</ElButton>
                                <ElButton text :icon="Download" :disabled="!ui.canWriteLinks" @click="run(actions.importData)">导入配置</ElButton>
                            </SettingsGroup>
                        </template>
                    </div>
                </div>
            </ElPopover>
            <Teleport to="#nav-tools" :disabled="!drawerMode">
                <!-- 抽屉打开后通过遮罩、Esc 或选择分类收起。 -->
                <ElButton v-if="!drawerOpen" id="category-menu-toggle" text :icon="expanded ? Fold : Expand"
                    :aria-label="toggleLabel" :title="toggleLabel" aria-controls="category-drawer" :aria-expanded="expanded"
                    @click="drawerMode ? setDrawer(true) : actions.collapse(!ui.collapsed)" />
            </Teleport>
        </div>
    </aside>
    <component v-if="dialogs" :is="dialogs" :mobile="mobile" :touch="touch" @closed="focusSettings"/>
    <input type="file" id="import-file-input" accept=".json,.html,.htm,.txt" hidden>
</template>
