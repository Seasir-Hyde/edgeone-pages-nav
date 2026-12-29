<script setup>
import { computed, inject } from 'vue';
import { ElButton, ElDialog, ElInput, ElOption, ElSelect, ElSlider, ElSwitch } from './dialog-elements.js';
import Dialogs from './Dialogs.vue';
import ThemeDialogs from './ThemeDialogs.vue';
import MenuEditor from './MenuEditor.vue';
import WallpaperDialog from './WallpaperDialog.vue';

defineProps({mobile: Boolean, touch: Boolean});
defineEmits(['closed']);
const ui = inject('ui');
const actions = inject('actions');
const columnKey = computed(() => ui.appLayout ? 'appColumns' : 'columns');
const sliders = [
    {key:'glass-blur', label:'玻璃模糊', min:2, max:32, unit:'px'},
    {key:'glass-tint', label:'卡片与搜索框底色浓度', min:10, max:68, unit:'%'},
    {key:'bookmark-radius', label:'卡片圆角', min:8, max:32, unit:'px'},
    {key:'search-radius', label:'搜索框圆角', min:8, max:30, unit:'px'},
];
</script>

<template>
    <Dialogs/>
    <MenuEditor/>
    <ThemeDialogs/>
    <WallpaperDialog @closed="$emit('closed')"/>
    <ElDialog v-model="ui.appearanceOpen" title="首页外观" width="min(460px, 100vw - 28px)" align-center append-to-body @closed="$emit('closed')">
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
            <ElButton type="primary" @click="ui.appearanceOpen = false">完成</ElButton>
        </template>
    </ElDialog>

    <ElDialog v-model="ui.layoutOpen" title="系统布局" width="min(460px, 100vw - 28px)" align-center append-to-body @closed="$emit('closed')">
        <div id="layout-panel" class="nav-fields">
            <label class="switch-line">APP 视图<ElSwitch id="layout-switch-checkbox" :model-value="ui.appLayout" @change="actions.layout"/></label>
            <label class="switch-line">显示搜索<ElSwitch id="layout-search-switch" :model-value="ui.layout.showSearch" @change="value => actions.updateLayout({showSearch: value})"/></label>
            <label class="switch-line">显示天气<ElSwitch id="layout-weather-switch" :model-value="ui.layout.showWeather" @change="value => actions.updateLayout({showWeather: value})"/></label>
            <label v-if="!mobile" class="switch-line">
                <span>自动隐藏侧边栏
                    <small class="dialog-hint">{{ touch ? '点左上角菜单展开，选择分类或点空白处收起' : '鼠标移到浏览器左边缘时展开' }}</small>
                </span>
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
            <ElButton type="primary" @click="ui.layoutOpen = false">完成</ElButton>
        </template>
    </ElDialog>
</template>
