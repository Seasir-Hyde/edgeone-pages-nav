// 直接引入组件入口，避免把完整的插件注册表打进首页。
export { ElConfigProvider } from 'element-plus/es/components/config-provider/index';
export { ElMessage } from 'element-plus/es/components/message/index';
export { ElMessageBox } from 'element-plus/es/components/message-box/index';
export { ElButton } from 'element-plus/es/components/button/index';
export { ElIcon } from 'element-plus/es/components/icon/index';
export { ElMenu, ElMenuItem, ElSubMenu } from 'element-plus/es/components/menu/index';
export { ElPopover } from 'element-plus/es/components/popover/index';
export { ElSwitch } from 'element-plus/es/components/switch/index';

import 'element-plus/theme-chalk/dark/css-vars.css';
import 'element-plus/es/components/menu/style/css';
import 'element-plus/es/components/popover/style/css';
import 'element-plus/es/components/switch/style/css';
import 'element-plus/es/components/button/style/css';
import 'element-plus/es/components/message/style/css';
import 'element-plus/es/components/message-box/style/css';
