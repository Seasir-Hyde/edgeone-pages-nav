<div align="center">
  <img src="assets/banner.svg" alt="EdgeOne Pages Nav" width="100%" />
  <p>使用 EdgeOne Pages 搭建的轻量化导航页面。集成书签管理、图标自动获取、拖拽排序、私密链接保护、主题换肤等功能。</p>
  <p>
    <a href="https://dh.wgh.me"><strong>🌐 在线演示</strong></a>
    &nbsp;·&nbsp;
    <a href="https://github.com/wgh208/EdgeOne-Pages-Nav"><strong>GitHub</strong></a>
    &nbsp;·&nbsp;
    <a href="#一键部署"><strong>🚀 一键部署</strong></a>
    &nbsp;·&nbsp;
    <a href="#功能特性"><strong>✨ 功能特性</strong></a>
    &nbsp;·&nbsp;
    <a href="#本地开发"><strong>🛠 本地开发</strong></a>
  </p>
  <p>
    <img alt="EdgeOne Pages" src="https://img.shields.io/badge/EdgeOne-Pages-00A3FF?style=flat-square" />
    <img alt="Node.js" src="https://img.shields.io/badge/Node.js-20.x-339933?style=flat-square&logo=node.js&logoColor=white" />
    <img alt="License" src="https://img.shields.io/badge/License-MIT-3DA639?style=flat-square" />
    <img alt="Demo" src="https://img.shields.io/badge/Demo-dh.wgh.me-0ea5e9?style=flat-square" />
    <img alt="GitHub stars" src="https://img.shields.io/github/stars/wgh208/EdgeOne-Pages-Nav?style=flat-square" />
  </p>
</div>

> **演示站点：** <https://dh.wgh.me>  
> **存储方式：** EdgeOne Blob（自动创建命名空间，无需申请 KV）  
> **运行方式：** EdgeOne Pages Functions · Node.js 20

---

## 📖 项目简介

**EdgeOne Pages Nav** 是一个可以完全托管在腾讯云 EdgeOne Pages 上的个人导航页。它把书签、分类、主题和登录状态都收进一个轻量的全栈项目里，不需要购买服务器、不需要数据库，也不需要单独维护后端。

项目使用 **Node.js 20 Cloud Functions** 提供页面与 API，使用 **EdgeOne Blob** 持久化数据。首次写入时会自动创建名为 `cf-nav` 的 Blob 命名空间，因此没有 KV 白名单也可以直接部署。

前端采用单文件 HTML + 内联 CSS/JS，打开即用；管理端支持在线增删改、拖拽排序、导入 Chrome/Edge 书签、发布全局主题和自动备份。

<p align="center">
  <img src="assets/screenshot-desktop.png" alt="EdgeOne Pages Nav 桌面端预览" width="920" />
</p>

---

## 功能特性

### 内容管理

- **书签管理**：新增、编辑、删除、分类归档，支持自定义图标和描述。
- **批量操作** 在编辑模式下勾选书签或分类，打开已选数量旁的「批量操作」下拉菜单。选择「取消选择」可清空勾选。
- **批量设置私密书签** 在「批量操作」中选择「设为私密」或「取消私密」，核对需要变更的书签数后确认。操作只影响选中的书签，隐藏分类仍对访客不可见。
- **批量删除** 在编辑模式下勾选分类名旁的复选框，可同时删除多个分类及其全部书签，也可勾选空分类。点「全选」会选中所有分类和书签。逐条点选书签或取消勾选分类中的任一书签时，会保留该分类。使用本站搜索时只选择可见书签，「全选结果」也会保留分类。在「批量操作」中选择「批量删除」，核对分类和书签数量后确认。
- **拖拽排序**：PC 端鼠标拖拽、移动端长按拖拽，分类和卡片都可以调整顺序。
- **分类视图** 首次打开首页时默认选中「全部书签」，展示所有可见分组。点击分类可单独查看该组，再次点击同一分类可返回全部书签。编辑模式保留全部分类，支持跨组拖拽。
- **导入导出** 登录后展开「设置 → 配置管理」，可导出 JSON 配置、HTML 书签或 TXT 备份。导入时也支持 Chrome / Edge 书签（.html、.htm）和 EdgeOne Blob 历史备份（.txt）。
- **自动备份** 普通保存每 10 分钟最多备份一次。导入覆盖已有配置前会单独备份，最多保留 10 份历史数据。

### 图标与搜索

- **菜单图标** 在编辑模式点击一级菜单旁的铅笔，可选择内置图标、输入单个表情或文字、粘贴图片网址，或上传不超过 5 MB 的图片。上传的图片会等比缩放到 48×48 的 PNG 画布中。
- **独立分类图标** 进入编辑模式，展开侧栏，点击未关联分类右侧的铅笔，选好图标后点「保存」。无需改名或关联一级菜单。也可以点书签区分类标题旁的铅笔，同时编辑名称和图标。
- **菜单内的分类图标** 点击所属一级菜单旁的铅笔，在「关联书签分类」中点「换图标」，选好后点「确定」，再保存菜单。同一分类在不同菜单中可使用不同图标。移出所有菜单后，分类会恢复独立图标，默认为文件夹。
- **Icônes 图标库** 一级菜单和分类都能切换到「Icônes 图标库」，输入英文关键词（如 `rocket`）搜索并点选。也可以从 [Icônes](https://icones.js.org/) 复制图标名（如 `mdi:github`）或图标详情链接，粘贴到自定义图标输入框。图标通过 Iconify 按需在线加载，加载失败时显示默认图标。
- **图标自动获取**：默认直接调用图标 API，失败时回退到默认图标；也可以切换为服务端代理模式。
- **聚合搜索**：按 `/` 聚焦搜索框，按 `Esc` 清空搜索。本站搜索匹配名称、网址、描述和分类，也可切换到 Google、Bing 或百度。
- **响应式布局**：在侧边栏底部打开「设置 → 系统布局」，通过「APP 视图」开关切换图标视图与卡片视图，适配桌面和手机。

### 主题与外观

- **主题换肤**：内置多套主题，支持 tweakcn 社区主题。
- **全局主题**：管理员切换主题后可以发布给所有访客；普通访客的换肤只保存在本地。
- **颜色模式** 首次访问默认使用亮色。点击首页右上角的月亮切换到深色，点击太阳切回亮色。浏览器会记住你的选择。
- **液态玻璃**：搜索框和分类栏带有边缘折射与指针高光。分类和视图切换支持系统的「减少动态效果」偏好。
- **壁纸** 在「设置 → 个性化 → 壁纸」中选择预设或添加自己的图片，点击「应用」后保存在当前浏览器。
- **首页外观** 在「设置 → 个性化 → 首页外观」中可调节玻璃模糊、开关交互动效。卡片与搜索框共用底色浓度，圆角可分别调节。
- **系统布局** 打开「设置 → 系统布局」弹窗，可切换 APP 视图、控制搜索框和天气的显示、填写网站描述并选择每行书签数量。桌面端 APP 视图默认每行 12 个图标，窄屏会自动减少列数。APP 视图和卡片视图分别记住每行数量。两个弹窗内的修改都即时生效并保存在当前浏览器，点击「恢复默认」只会重置当前弹窗的设置。
- **自动隐藏侧边栏** 在「设置 → 系统布局」中开启。平板上点左上角的菜单按钮展开侧边栏，选择分类或点侧边栏外即可收起。桌面上将鼠标移到浏览器左边缘展开，移开后自动收起。手机上始终使用左上角的菜单按钮。
- **天气** 默认关闭。开启后，浏览器直接请求 [UAPI 天气接口](https://uapis.cn/docs/api-reference/get-misc-weather)，按访问 IP 显示地区、天气和气温，无需配置密钥或授予定位权限。页面可见时每 15 分钟刷新一次。使用代理时，显示的可能是代理出口所在地区。
- **主题导入导出**：支持 JSON 文件 / 文本导入，带结构校验和 CSS 值消毒。

### 安全

- **私密链接**：标记为私密的书签只对登录管理员可见，公开接口会在服务端过滤。
- **JWT 登录**：Access Token + HttpOnly Refresh Cookie，支持自动续期和主动吊销。
- **登录限流**：同一客户端连续输错 5 次锁定 15 分钟。
- **输入防护**：URL 协议白名单、HTML 属性转义、主题 CSS 值白名单。
- **代理防护**：图标代理会拦截内网地址和非图片响应（仅在代理模式下启用）。

### 性能

- **首屏数据直出**：公开书签在服务端直接注入 HTML，未登录访客不用等待 `/api/getLinks`。
- **图标直连 CDN**：默认不再为每个图标调用一次函数。
- **主题与数据并行读取**：减少串行等待。
- **ETag 缓存**：内容和数据变化后自动失效旧缓存。
- **无 Google Fonts 依赖**：默认使用系统中文字体，避免国内网络不可达导致的额外等待。

---

## 🏗 技术架构

<p align="center">
  <img src="assets/architecture.svg" alt="EdgeOne Pages Nav 架构图" width="920" />
</p>

```
浏览器
  │
  ▼
EdgeOne Pages
  ├── Cloud Functions (Node.js 20)
  │     ├── /                 首屏 HTML + 公开数据直出
  │     ├── /api/login        管理员登录 / JWT
  │     ├── /api/getLinks     书签数据（公开/登录两种视图）
  │     ├── /api/saveData     保存书签
  │     ├── /api/saveTheme    发布全局主题
  │     └── /api/icon         图标代理（可选）
  │
  └── Blob Storage
        └── cf-nav            书签 / 主题 / 备份
```

- **页面与 API**：`cloud-functions/index.js`（根路径）和 `cloud-functions/[[id]].js`（其余路径）。
- **业务核心**：`lib/nav-worker.js`，包含路由、鉴权、数据校验、主题、图标、备份等逻辑。
- **存储适配**：`lib/blob-kv.js` + `lib/blob-kv-core.js`，把 Blob 包装成项目内部使用的 KV 接口。
- **数据一致性**：Blob 使用 `consistency: "strong"`，保存后立即读取即可看到最新数据。

---

## 一键部署

[![使用 EdgeOne Makers 部署](https://cdnstatic.tencentcs.com/edgeone/pages/deploy.svg)](https://console.cloud.tencent.com/edgeone/makers/new?repository-url=https%3A%2F%2Fgithub.com%2Fwgh208%2FEdgeOne-Pages-Nav&project-name=EdgeOne-Pages-Nav&env=ADMIN_PASSWORD%2CJWT_SECRET)

点击按钮后会跳转到 EdgeOne Makers，并自动填入本仓库地址。创建项目时填写两个必填环境变量：

| 变量名 | 必填 | 说明 |
|---|---|---|
| `ADMIN_PASSWORD` | ✅ | 管理员登录密码，至少 8 个字符 |
| `JWT_SECRET` | ✅ | JWT 签名密钥，至少 32 个字符的随机字符串 |

部署完成后：

1. 打开 EdgeOne 分配的域名；
2. 点击首页右上角的用户图标，输入 `ADMIN_PASSWORD` 登录。登录后，点击同一位置的电源图标即可退出登录；
3. 进入编辑模式，添加分类和书签；
4. 如有需要，可在「设置 → 个性化 → 主题皮肤」中选择主题并发布。

> 不需要创建 KV、数据库或对象存储桶。Blob 命名空间 `cf-nav` 会在首次写入时自动创建。

---

## 🧭 手动部署

如果不想用一键按钮，也可以手动导入仓库：

### 1. 准备仓库

Fork 本仓库，或把代码推送到自己的 GitHub 仓库。

### 2. 创建 Makers 项目

1. 打开 [EdgeOne Makers 控制台](https://console.cloud.tencent.com/edgeone/makers)；
2. 点击「创建项目」→「导入 Git 仓库」；
3. 选择你的 `EdgeOne-Pages-Nav` 仓库和分支；
4. 框架选择「Other / 其他」，构建命令留空；
5. 输出目录保持项目根目录。

项目没有前端构建步骤，平台会自动执行 `npm install` 安装 `@edgeone/pages-blob`。

### 3. 配置环境变量

在项目设置的「环境变量」中添加：

| 变量名 | 必填 | 默认值 | 说明 |
|---|---|---|---|
| `ADMIN_PASSWORD` | ✅ | 无 | 管理员密码，至少 8 个字符 |
| `JWT_SECRET` | ✅ | 无 | JWT 签名密钥，至少 32 个字符 |
| `DEFAULT_USER` | ⬜ | `testUser` | 数据 key 前缀，也是用户标识 |
| `ALLOWED_ORIGINS` | ⬜ | 空 | 允许跨域的来源，多个用英文逗号分隔 |
| `ICON_API` | ⬜ | `https://api.xinac.net/icon/?url=` | 图标 API 前缀 |
| `PREFER_ICON_API` | ⬜ | `true` | `true` 浏览器直连图标 API；`false` 走 `/api/icon` 代理 |

### 4. 部署并绑定域名

点击部署，等待构建完成。然后可以在「域名管理」里绑定自己的域名并开启 HTTPS。

### 5. 首次使用

访问站点 → 登录 → 添加书签。通过「设置 → 配置管理 → 导入配置」可直接选择本站 JSON 配置、Chrome / Edge 的 HTML 书签，或从 EdgeOne Blob 下载的 TXT 历史备份，无需修改文件后缀。

---

## 本地开发

需要 Node.js 20+ 和 EdgeOne CLI：

```bash
npm install -g edgeone
git clone https://github.com/wgh208/EdgeOne-Pages-Nav.git
cd EdgeOne-Pages-Nav
npm install
edgeone login
edgeone makers link --name EdgeOne-Pages-Nav
edgeone makers dev --name EdgeOne-Pages-Nav
```

默认访问 `http://127.0.0.1:8088/`。

本地运行 `edgeone makers dev` 时，登录失败次数仅保存在开发进程内，连续输错 5 次后锁定 30 秒。线上仍使用 Blob 记录失败次数，连续输错 5 次后锁定 15 分钟。两种环境都需要正确的管理员密码。

> Blob 在本地开发时需要先关联到 Makers 项目（`link`），否则会提示缺少 Blob 凭据；只预览页面不需要 Blob。

---

## 📁 项目结构

```
EdgeOne-Pages-Nav/
├── cloud-functions/
│   ├── index.js              # 根路径 / 的入口
│   └── [[id]].js             # 其余路径的入口（/api/* 等）
├── lib/
│   ├── nav-worker.js         # 页面组装、书签管理、路由、鉴权和数据
│   ├── nav-config.js         # 前后端共用的书签配置校验和统计
│   ├── nav-export.js         # JSON 配置、HTML 书签和 TXT 备份的文件生成
│   ├── nav-menus.js          # 菜单配置、图标校验和公开分类过滤
│   ├── nav-menu-icons.js     # 菜单与关联分类共用的图标选择器
│   ├── nav-styles.js         # 首页布局和玻璃材质变量
│   ├── nav-landscape.js      # 昼夜背景和玻璃边缘折射
│   ├── nav-interactions.js   # 搜索、分类、时钟和视图过渡
│   ├── blob-kv.js            # Blob 初始化（命名空间 cf-nav）
│   └── blob-kv-core.js       # Blob → KV 接口适配
├── assets/
│   ├── banner.svg
│   ├── architecture.svg
│   └── screenshot-desktop.png
├── package.json
├── package-lock.json
├── .env.example
├── LICENSE
└── README.md
```

---

## 🔌 API 一览

| 方法 | 路径 | 说明 |
|---|---|---|
| `GET` | `/` | 导航页 HTML（含公开数据直出） |
| `POST` | `/api/login` | 管理员登录，返回 Access Token |
| `POST` | `/api/refreshToken` | 使用 HttpOnly Cookie 续期 |
| `GET` | `/api/validateToken` | 校验登录状态 |
| `POST` | `/api/logout` | 退出并吊销 Token |
| `GET` | `/api/getLinks` | 管理员获取含 `rev` 的完整配置，访客只能读取公开数据 |
| `POST` | `/api/saveData` | 保存分类或菜单，请求头 `X-Nav-Rev` 必填 |
| `POST` | `/api/importData` | 导入配置，必须提供 `categories` 和请求头 `X-Nav-Rev`。书签数为 0 时还需发送请求头 `X-Confirm-Empty: true` |
| `POST` | `/api/exportData` | 导出配置 |
| `POST` | `/api/backupData` | 手动备份 |
| `GET` | `/api/getTheme` | 获取已发布主题 |
| `POST` | `/api/saveTheme` | 发布全局主题 |
| `GET` | `/api/icon` | 图标代理（`PREFER_ICON_API=false` 时使用） |
| `GET` | `/api/theme-proxy` | tweakcn 主题代理 |

---

## 💾 数据与备份

数据保存在 EdgeOne Blob 的 `cf-nav` 命名空间中：

| Key | 内容 |
|---|---|
| `testUser`（或 `DEFAULT_USER`） | 同一份 JSON 中保存书签分类、菜单和版本 `rev` |
| `testUser:theme` | 已发布的全局主题 |
| `backup_testUser_*` | 自动、手动和导入前的备份，共保留最近 10 份 |
| `__backup_ts__` | 上次备份时间戳 |
| `__keygen__` | Token 吊销世代 |
| `__rev__` | 兼容旧版的缓存标记，不参与保存校验 |
| `__nav_write_*` | 协调各云函数实例写入的临时标记 |

- 所有读写使用 **strong consistency**，保存后立即读取即可看到最新数据。
- 免费额度 1 GB，对个人导航站通常足够。

### 多个页面同时编辑

同一页面的保存请求按顺序提交。两个页面从同一版本开始编辑时，先保存的修改会保留，另一页会提示冲突并暂停提交。请先点击「下载草稿」，再点击「读取最新版」，对照草稿手动合并。直接导入草稿会替换整份配置。草稿只保存在本页内存中，刷新、退出登录或成功重新读取后会清除。下载的 JSON 可能包含私密书签，请妥善保管。

调用 API 时，用管理员身份读取 `/api/getLinks`，把响应中的 `rev` 原样放入请求头 `X-Nav-Rev`。每次保存成功后使用返回的新 `rev`。缺少版本会收到 `428 REV_REQUIRED`，版本过期会收到 `409 REV_CONFLICT`。导入时也必须提交当前页面的版本，文件中的版本不生效。升级后请刷新此前打开的页面。

所有写入端都要遵循同一流程。每次请求登记独立的 Blob 标记，强一致列举确认只有自己后，再读取、校验并写入整份配置。其他请求仍在写入时可能返回 `409 WRITE_BUSY`。如遇 `503 WRITE_UNCERTAIN`，服务端无法确认写入结果，会保留标记以防迟到的写入覆盖数据。若持续提示忙，请先暂停写入，核实云函数日志、存储内容和备份，确认没有进行中的写入后再清理对应的遗留标记。

### 读取书签失败时

只有书签记录尚未创建时，服务端才会初始化空库。已保存的空分类和旧版数组分类仍可正常读取。

| `/api/getLinks` 响应 | 含义和处理方法 |
|---|---|
| `503 STORAGE_UNAVAILABLE` | 存储暂时不可读。待服务恢复后点击「重试」。 |
| `500 DATA_CORRUPT` | 已有记录无法解析，或分类、书签、菜单结构无效。请先保留存储原文，检查数据和历史备份，修复后重试。 |

故障期间，当前页面保留最近成功读取或保存的内容，暂停编辑和导入。登录后只有收到 `X-Nav-Scope: full` 且校验通过的完整数据才恢复写入。访客只能看到公开书签。页面不会把私密书签存入浏览器缓存，刷新页面后可能只看到错误提示和重试按钮。

### 导出配置

登录后打开「设置 → 配置管理 → 导出配置」，选择文件格式并点击「导出」。每次打开都默认选中 JSON。

| 格式 | 用途 |
|---|---|
| JSON | 完整备份书签和菜单，保留原有的两空格缩进。可通过「导入配置」恢复。 |
| HTML | 生成 Chrome / Edge 可导入的书签文件，每个分类对应一个文件夹。 |
| TXT | 使用与 EdgeOne Blob 备份兼容的单行 JSON 文本，可通过「导入配置」恢复。 |

三种文件都包含隐藏分类和私密书签，请妥善保管。**HTML 不保留菜单和隐私设置，导入浏览器后所有书签均可见。**

### 导入配置

在「设置 → 配置管理 → 导入配置」中选择文件。确认前可查看现有书签数、导入后的书签数和菜单变更。数量包含隐藏分类和私密书签。导入会替换所有书签分类，文件不含 `menus` 时保留现有菜单。

- JSON 和 TXT 必须包含有效的 `categories` 对象。主题文件请通过「主题皮肤 → 导入主题」导入。
- 明确的空配置（如 `{"categories": {}}`）和仅含空分类的配置需要再次确认清空。没有可用书签的 HTML 文件无法导入。
- 已有配置时，服务端会先备份原始数据，不受 10 分钟间隔限制。读取或备份失败时会停止导入，保留原配置。

---

## ⚡ 性能说明

这版针对「打开慢」做过专门优化：

- 首页公开书签由服务端直接注入，不再等待一次 `/api/getLinks`。
- 主题与书签数据并行读取。
- 默认图标由浏览器直接请求图标 CDN，不再每张卡片调用一次函数。
- 统计脚本使用 `async`，不阻塞 `DOMContentLoaded`。
- 默认移除 Google Fonts，国内网络不会卡在不可达域名上。
- HTML 使用 ETag 校验，内容变化后自动绕过旧缓存。

> 管理员登录后仍会拉取包含私密链接的完整数据；公开直出只包含公开书签。

---

## 🔒 安全说明

- `ADMIN_PASSWORD` 和 `JWT_SECRET` 只存在于 EdgeOne 环境变量中，不会进入前端代码。
- 私密链接在服务端过滤，未登录请求不会返回。
- 登录接口按客户端 IP 限流，连续失败 5 次锁定 15 分钟。
- 主题变量经过白名单与 CSS 值消毒，避免样式注入。
- 图标 / 主题代理默认拦截内网地址，仅返回图片类型响应。
- 建议使用至少 32 位随机字符串作为 `JWT_SECRET`，并定期更换。

---

## ❓ 常见问题

<details>
<summary><strong>没有 EdgeOne KV 权限可以部署吗？</strong></summary>

可以。本项目使用 EdgeOne Blob，不需要 KV 白名单。首次写入会自动创建 `cf-nav` 命名空间。
</details>

<details>
<summary><strong>数据存在哪里？会丢吗？</strong></summary>

数据存在 EdgeOne Blob。项目会自动备份最近 10 份，仍建议定期导出 JSON 到本地。
</details>

<details>
<summary><strong>忘记管理员密码怎么办？</strong></summary>

在 EdgeOne 项目设置里修改 `ADMIN_PASSWORD` 环境变量，然后重新部署。
</details>

<details>
<summary><strong>图标不显示？</strong></summary>

先检查目标站点或 `ICON_API` 是否可访问；也可以把 `PREFER_ICON_API` 设为 `false`，改用 `/api/icon` 代理模式。
</details>

<details>
<summary><strong>部署后提示 Blob 未初始化 / 缺少 deployCredential？</strong></summary>

确认部署的是 Cloud Functions，并且 `package.json` 中的 `@edgeone/pages-blob` 已安装；本地开发需要先执行 `edgeone makers link`。
</details>

<details>
<summary><strong>如何换域名？</strong></summary>

在 Makers 项目的「域名管理」中绑定自定义域名，按提示配置 CNAME 和 HTTPS 证书即可。
</details>

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request：

1. Fork 本仓库；
2. 创建分支：`git checkout -b feature/your-feature`；
3. 提交修改并附上必要的说明；
4. 发起 Pull Request。

如果这个项目对你有帮助，欢迎点一个 ⭐ Star。

---

## 🙏 致谢

- 产品形态与早期 Cloudflare Workers 版本来自 [lineagett/cf-workers-nav](https://github.com/lineagett/cf-workers-nav)。
- 本项目的 EdgeOne Pages 版本重构了运行时、存储层、鉴权适配、首屏渲染与部署方式。
- 感谢 [Tailwind CSS](https://tailwindcss.com/)、[tweakcn](https://tweakcn.com/)、[xinac](https://api.xinac.net/) 以及 EdgeOne 社区。

---

## 📄 License

[MIT](LICENSE) © 2026 wgh208
