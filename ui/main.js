import { createApp, h, reactive, ref } from 'vue';
import { ElConfigProvider, ElMessageBox } from './elements.js';
import zhCn from 'element-plus/es/locale/lang/zh-cn';
import Sidebar from './Sidebar.vue';
import Dialogs from './Dialogs.vue';
import ThemeDialogs from './ThemeDialogs.vue';
import MenuEditor from './MenuEditor.vue';
import './ui.css';

export function mount(actions, initialColorMode) {
    const ui = reactive({
        names: [], groups: [], ungrouped: [], selected: null, expanded: null,
        collapsed: false, editing: false, loggedIn: false, settings: false, sort: false,
        dark: document.documentElement.classList.contains('dark'),
        followSystemTheme: initialColorMode === 'system',
        remember: localStorage.getItem('savePreferences') === 'true',
        appLayout: localStorage.getItem('appLayout') === 'true',
        layout: {showSearch: true, showWeather: false, description: '', columns: 'auto'},
        appearance: {}, systemMotion: false, storageError: false, checkStatus: '',
        login: false, bookmark: null, editor: null,
        theme: {open: false, source: '', importing: false, exporting: false, input: '', output: '', ready: false},
    });
    const app = createApp({
        render: () => h(ElConfigProvider, { locale: zhCn }, {
            default: () => [h(Sidebar), h(Dialogs), h(MenuEditor), h(ThemeDialogs)],
        }),
    });
    app.provide('ui', ui);
    app.provide('actions', actions);
    app.mount('#nav-ui');
    return ui;
}

const buttons = { confirmButtonText: '确定', cancelButtonText: '取消', closeOnClickModal: false };

export function confirm(message) {
    return ElMessageBox.confirm(message, '确认操作', buttons).then(() => true, () => false);
}

export function prompt(title, value) {
    return ElMessageBox.prompt('', title, {
        ...buttons, inputPlaceholder: '输入分类名称', inputValue: value,
    }).then(result => result.value?.trim() || '', () => null);
}

export function alert(message) {
    return ElMessageBox.alert(message, '提示', {
        confirmButtonText: '我知道了', closeOnPressEscape: true,
    }).catch(() => {});
}

export async function rateLimit(seconds) {
    const remaining = ref(seconds);
    const timer = setInterval(() => {
        if (--remaining.value <= 0) clearInterval(timer);
    }, 1000);
    try {
        await alert(() => h('p', remaining.value > 0
            ? '登录已被限制，请' + remaining.value + '秒后再试' : '已过限时，可重新尝试登录'));
    } finally {
        clearInterval(timer);
    }
}
