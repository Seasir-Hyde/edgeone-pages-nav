<script setup>
import { computed, inject, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { ElButton, ElDialog, ElIcon, ElInput, ElMenu, ElMenuItem, ElSubMenu, ElOption, ElPopover, ElSelect, ElSlider, ElSwitch } from './elements.js';
import { ArrowRight, Brush, Close, Download, Edit, Expand, Fold, Grid, Link, Lock,
    Operation, Picture, Plus, Search, Sort, SwitchButton, Upload } from '@element-plus/icons-vue';
import MenuIcon from './MenuIcon.vue';
import WallpaperDialog from './WallpaperDialog.vue';
import logo from '../assets/hyed.svg';

const ui = inject('ui');
const actions = inject('actions');
const appearance = ref(false);
const wallpaper = ref();
const systemLayout = ref(false);
const columnKey = computed(() => ui.appLayout ? 'appColumns' : 'columns');
const menu = ref();
const mobileScreen = matchMedia('(max-width: 700px)');
const mobile = ref(mobileScreen.matches);
const drawerOpen = ref(false);
const compact = computed(() => !mobile.value && ui.collapsed);
const expanded = computed(() => mobile.value ? drawerOpen.value : !ui.collapsed);
const toggleLabel = computed(() => expanded.value ? '收起侧边栏菜单' : '展开侧边栏菜单');
const sliders = [
    {key:'glass-blur', label:'玻璃模糊', min:2, max:32, unit:'px'},
    {key:'glass-tint', label:'卡片与搜索框底色浓度', min:10, max:68, unit:'%'},
    {key:'bookmark-radius', label:'卡片圆角', min:8, max:32, unit:'px'},
    {key:'search-radius', label:'搜索框圆角', min:8, max:30, unit:'px'},
];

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
    ui.settings = false;
    if (drawerOpen.value) setDrawer(false);
}
function select(name) {
    if (drawerOpen.value) setDrawer(false);
    actions.select(name);
}
function focusSettings() {
    const id = mobile.value && !drawerOpen.value ? 'category-menu-toggle' : 'profile-menu-toggle';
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
    if (open) actions.closeSearchMenu();
});
onMounted(() => {
    mobileScreen.addEventListener('change', switchScreen);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
});
onUnmounted(() => {
    mobileScreen.removeEventListener('change', switchScreen);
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
    nextTick(() => document.querySelector('.el-sub-menu.is-opened > .el-sub-menu__title')?.focus());
}
function moveFocus(event) {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const items = [...event.currentTarget.querySelectorAll('.el-sub-menu__title, .el-menu-item, button')]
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
    <div v-if="mobile" class="category-backdrop" :class="{'is-open': drawerOpen}"
        aria-hidden="true" @click="setDrawer(false)"></div>
    <aside id="category-drawer" class="category-drawer-panel" :class="{compact, 'is-open': drawerOpen, 'settings-open': ui.settings}"
        :inert="mobile && !drawerOpen" aria-label="网站导航">
        <div class="category-brand-row">
            <a class="nav-brand" href="/" aria-label="Hyed导航 · 返回首页">
                <img :src="logo" width="36" height="36" alt="">
                <span v-if="!compact">Hyed导航</span>
            </a>
            <ElButton v-if="ui.editing && !compact && ui.names.length > 1" id="category-sort-toggle"
                text :icon="Sort" title="调整分类顺序" aria-label="调整分类顺序" @click="ui.sort = true" />
        </div>
        <nav id="category-menu" class="category-dock" aria-label="书签分类" @keydown="moveFocus">
            <ElMenu :key="compact + ':' + ui.editing + ':' + ui.groups.map(g => g.id).join(',')" ref="menu"
                :collapse="compact" :collapse-transition="false" unique-opened
                :default-openeds="ui.expanded ? [ui.expanded] : []"
                @open="id => ui.expanded = id" @close="() => ui.expanded = null">
                <ElMenuItem v-if="ui.names.length" id="category-all" index="all:" tabindex="0" title="全部书签"
                    :aria-pressed="ui.selected === actions.all" @click="select(actions.all)">
                    <MenuIcon icon="bookmark" /><span v-if="!compact">全部书签</span>
                </ElMenuItem>
                <template v-for="group in ui.groups" :key="group.id">
                    <ElMenuItem v-if="compact" :index="group.id" :title="group.name" tabindex="0"
                        :aria-label="group.name" :aria-pressed="group.children.includes(ui.selected)" @click="expand(group)">
                        <MenuIcon :icon="group.icon" />
                    </ElMenuItem>
                    <ElSubMenu v-else :index="group.id" :data-menu-id="group.id">
                        <template #title>
                            <MenuIcon :icon="group.icon" />
                            <span class="menu-title" :title="group.name">{{ group.name }}</span>
                            <ElButton v-if="ui.editing" class="menu-edit" text :icon="Edit" title="编辑一级菜单"
                                :aria-label="'编辑一级菜单：' + group.name" @click.stop="actions.editMenu(group.id)" @keydown.stop />
                        </template>
                        <ElMenuItem v-for="name in group.children" :key="name" :index="group.id + ':' + name"
                            :data-target="name" :title="name" tabindex="0" :aria-pressed="ui.selected === name" @click="select(name)">
                            <MenuIcon :icon="group.childIcons?.[name]" fallback="bookmark"/>
                            <span class="menu-title">{{ name }}</span>
                        </ElMenuItem>
                        <ElMenuItem v-if="!group.children.length" disabled :index="'empty:' + group.id">
                            {{ ui.editing ? '点击铅笔关联分类' : '暂无可用分类' }}
                        </ElMenuItem>
                    </ElSubMenu>
                </template>
                <template v-if="!compact">
                    <ElMenuItem v-for="name in ui.ungrouped" :key="name" :index="'other:' + name" tabindex="0"
                        :title="name" :aria-pressed="ui.selected === name" @click="select(name)">
                        <MenuIcon icon="bookmark" /><span class="menu-title">{{ name }}</span>
                    </ElMenuItem>
                </template>
            </ElMenu>
            <ElButton v-if="ui.editing && !compact" id="menu-add" :icon="Plus" plain @click="actions.editMenu(null)">新建一级菜单</ElButton>
        </nav>
        <div class="category-footer">
            <ElPopover :placement="mobile ? 'top-end' : 'top-start'" :visible="ui.settings" :width="272" :show-arrow="false"
                popper-class="nav-settings" :offset="10" :persistent="true" :teleported="true">
                <template #reference>
                    <ElButton id="profile-menu-toggle" text aria-label="设置菜单" title="设置"
                        aria-controls="profile-dropdown" :aria-expanded="ui.settings" @click="ui.settings = !ui.settings">
                        <template #icon>
                            <svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24">
                                <path fill="currentColor" d="m12 1l9.5 5.5v11L12 23l-9.5-5.5v-11zm0 2.311L4.5 7.653v8.694l7.5 4.342l7.5-4.342V7.653zM12 16a4 4 0 1 1 0-8a4 4 0 0 1 0 8m0-2a2 2 0 1 0 0-4a2 2 0 0 0 0 4"/>
                            </svg>
                        </template>
                    </ElButton>
                </template>
                <div id="profile-dropdown">
                    <div id="profile-menu">
                        <ElButton id="edit-mode-btn" text :icon="ui.editing ? Close : ui.loggedIn ? Edit : Lock"
                            @click="run(actions.toggleEdit)">{{ ui.editing ? '退出编辑' : ui.loggedIn ? '进入编辑模式' : '编辑模式 (需登录)' }}</ElButton>
                        <template v-if="ui.loggedIn">
                            <ElButton id="check-all-btn" text :icon="Link" @click="actions.checkAll">一键检测 <small>{{ ui.checkStatus }}</small></ElButton>
                            <ElButton text :icon="Download" @click="run(actions.exportData)">导出配置</ElButton>
                            <ElButton text :icon="Upload" @click="run(actions.importData)">导入配置</ElButton>
                        </template>
                        <hr>
                        <ElButton id="appearance-toggle" text :icon="Operation" @click="run(() => appearance = true)">外观 <ElIcon><ArrowRight/></ElIcon></ElButton>
                        <ElButton id="wallpaper-toggle" text :icon="Picture" :disabled="!wallpaper?.ready"
                            @click="run(wallpaper.open)">壁纸 <ElIcon><ArrowRight/></ElIcon></ElButton>
                        <ElButton id="layout-config-toggle" text :icon="Grid" @click="run(() => systemLayout = true)">系统布局 <ElIcon><ArrowRight/></ElIcon></ElButton>
                        <ElButton id="theme-menu-btn" text :icon="Brush" @click="run(actions.openTheme)">主题皮肤 <ElIcon><ArrowRight/></ElIcon></ElButton>
                        <label><ElIcon><Search/></ElIcon>记住搜索引擎<ElSwitch id="save-preference-checkbox" :model-value="ui.remember" @change="actions.remember"/></label>
                        <hr>
                        <ElButton id="login-Btn" text :icon="SwitchButton" @click="run(actions.login)">{{ ui.loggedIn ? '退出登录' : '登录' }}</ElButton>
                    </div>
                </div>
            </ElPopover>
            <Teleport to="body" :disabled="!mobile">
                <!-- 移动端抽屉打开后不渲染任何关闭按钮，通过遮罩、Esc 或选择分类收起。 -->
                <ElButton v-if="!mobile || !drawerOpen" id="category-menu-toggle" text :icon="expanded ? Fold : Expand"
                    :aria-label="toggleLabel" :title="toggleLabel" aria-controls="category-drawer" :aria-expanded="expanded"
                    @click="mobile ? setDrawer(true) : actions.collapse(!ui.collapsed)" />
            </Teleport>
        </div>
    </aside>
    <WallpaperDialog ref="wallpaper" @closed="focusSettings"/>
    <ElDialog v-model="appearance" title="首页外观" width="min(460px, 100vw - 28px)" align-center append-to-body @closed="focusSettings">
        <div id="appearance-panel" class="nav-fields">
            <div v-for="item in sliders" :key="item.key" class="appearance-field">
                <span>{{ item.label }}</span><output>{{ ui.appearance[item.key] }}{{ item.unit }}</output>
                <ElSlider v-model="ui.appearance[item.key]" :aria-label="item.label" :min="item.min" :max="item.max"
                    :show-tooltip="false" @input="actions.applyAppearance" @change="actions.saveAppearance" />
            </div>
            <p v-if="ui.appLayout" class="appearance-hint">APP 视图下，底色浓度仅影响搜索框，卡片圆角不生效。</p>
            <label class="switch-line">交互动效<ElSwitch id="nav-motion" v-model="ui.appearance.motion" @change="actions.saveAppearance"/></label>
            <p v-if="ui.systemMotion">系统已启用「减少动态效果」</p>
            <p v-if="ui.storageError" role="status">浏览器无法保存，设置仅在本页生效</p>
        </div>
        <template #footer>
            <ElButton id="appearance-reset" @click="actions.resetAppearance">恢复默认</ElButton>
            <ElButton type="primary" @click="appearance = false">完成</ElButton>
        </template>
    </ElDialog>

    <ElDialog v-model="systemLayout" title="系统布局" width="min(460px, 100vw - 28px)" align-center append-to-body @closed="focusSettings">
        <div id="layout-panel" class="nav-fields">
            <label class="switch-line">APP 视图<ElSwitch id="layout-switch-checkbox" :model-value="ui.appLayout" @change="actions.layout"/></label>
            <label class="switch-line">显示搜索<ElSwitch id="layout-search-switch" :model-value="ui.layout.showSearch" @change="value => actions.updateLayout({showSearch: value})"/></label>
            <label class="switch-line">显示天气<ElSwitch id="layout-weather-switch" :model-value="ui.layout.showWeather" @change="value => actions.updateLayout({showWeather: value})"/></label>
            <label v-if="!mobile" class="switch-line sidebar-auto-hide-option">
                <span>自动隐藏侧边栏<small class="dialog-hint">鼠标移到浏览器左边缘时展开</small></span>
                <ElSwitch id="layout-sidebar-auto-hide" :model-value="ui.layout.autoHideSidebar"
                    @change="value => actions.updateLayout({autoHideSidebar: value})"/>
            </label>
            <label>网站描述
                <ElInput id="layout-description-input" :model-value="ui.layout.description" maxlength="80" show-word-limit
                    placeholder="请输入网站描述" @input="value => actions.updateLayout({description: value})" />
            </label>
            <div>
                <label for="layout-columns-select">每行数量</label>
                <ElSelect id="layout-columns-select" :model-value="ui.layout[columnKey]" @change="value => actions.updateLayout({[columnKey]: value})">
                    <ElOption label="自适应" value="auto" />
                    <ElOption v-for="count in [2, 3, 4, 5, 6, 8]" :key="count" :label="count + ' 个'" :value="String(count)" />
                    <ElOption v-if="ui.appLayout" label="12 个" value="12" />
                </ElSelect>
            </div>
            <p v-if="ui.storageError" class="dialog-hint" role="status">浏览器无法保存，设置仅在本页生效</p>
        </div>
        <template #footer>
            <ElButton id="layout-reset" @click="actions.resetLayout">恢复默认</ElButton>
            <ElButton type="primary" @click="systemLayout = false">完成</ElButton>
        </template>
    </ElDialog>
    <input type="file" id="import-file-input" accept=".json,.html,.htm,.txt" hidden>
</template>
