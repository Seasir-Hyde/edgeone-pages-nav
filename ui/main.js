import { createApp, h, reactive, ref } from 'vue';
import { ElConfigProvider, ElMessage, ElMessageBox } from './elements.js';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import Sidebar from './Sidebar.vue';
import { createWallpaper } from './wallpaper.js';
import ExportOptions from './ExportOptions.vue';
import { DEFAULT_EXPORT_FORMAT } from '../lib/nav-export.js';
import './ui.css';

export { createExportFile } from '../lib/nav-export.js';
export { validateImport } from '../lib/nav-config.js';

export function mount(actions) {
    actions.loadDialogs = () => import('./SettingsDialogs.vue').catch(() => {
        ElMessage.error('无法加载对话框，请重试。');
        return null;
    });
    const wallpaper = actions.wallpaper = createWallpaper(actions.wallpaperScene);
    const visibility = () => wallpaper.visibility(document.hidden);
    const ui = reactive({
        names: [], groups: [], ungrouped: [], ungroupedIcons: {}, selected: null, expanded: null,
        collapsed: false, editing: false, loggedIn: false, canWriteLinks: false, settings: false, sort: false,
        remember: localStorage.getItem('savePreferences') === 'true',
        appLayout: localStorage.getItem('appLayout') === 'true',
        layout: {showSearch: true, showWeather: false, autoHideSidebar: false, description: '', columns: 'auto', appColumns: '12'},
        appearance: {}, systemMotion: false, storageError: false, checkStatus: '',
        login: false, bookmark: null, categoryDraft: null, editError: null, editor: null,
        theme: {open: false, source: '', importing: false, exporting: false, input: '', output: '', ready: false},
    });
    const app = createApp({
        render: () => h(ElConfigProvider, { locale: zhCn }, {
            default: () => h(Sidebar),
        }),
    });
    app.provide('ui', ui);
    app.provide('actions', actions);
    app.onUnmount(() => {
        document.removeEventListener('visibilitychange', visibility);
        wallpaper.dispose();
    });
    app.mount('#nav-ui');
    visibility();
    document.addEventListener('visibilitychange', visibility);
    wallpaper.start();
    return ui;
}

const buttons = { confirmButtonText: '确定', cancelButtonText: '取消', closeOnClickModal: false };

export function confirm(message, title = '确认操作', options = {}) {
    return ElMessageBox.confirm(message, title, {...buttons, ...options}).then(() => true, () => false);
}

export async function confirmImport(filename, current, {total, menus}) {
    const menuChange = menus === undefined ? '保留现有菜单。'
        : menus.length ? '菜单将替换为文件中的 ' + menus.length + ' 项。' : '现有菜单也将清空。';
    const preview = h('div', [
        h('p', {class: 'dialog-hint'}, filename),
        h('strong', '现有 ' + current + ' 条书签，将替换为 ' + total + ' 条。'),
        h('p', menuChange),
        h('p', '导入前会先备份已有配置。备份失败时将停止导入。'),
    ]);
    const proceed = await confirm(preview, '导入配置', {
        autofocus: false, confirmButtonText: total ? '确认替换' : '继续',
    });
    if (!proceed) return false;
    if (total > 0) return true;
    return confirm('文件中没有书签。确定要清空全部书签并导入此配置吗？', '确认清空书签', {
        autofocus: false, type: 'warning', confirmButtonType: 'danger', confirmButtonText: '确认清空',
    });
}

export function chooseExportFormat() {
    const format = ref(DEFAULT_EXPORT_FORMAT);
    const message = () => h(ExportOptions, {
        modelValue: format.value,
        'onUpdate:modelValue': value => { format.value = value; },
    });
    return ElMessageBox.confirm(message, '导出配置', {
        ...buttons, confirmButtonText: '导出', customClass: 'export-dialog',
    }).then(() => format.value, () => null);
}

export function success(message) {
    ElMessage.success(message);
}

export function alert(message) {
    return ElMessageBox.alert(message, '提示', {
        confirmButtonText: '我知道了', closeOnPressEscape: true,
    }).catch(() => {});
}
