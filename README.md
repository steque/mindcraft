# MindCraft · 认知升级

> Think Clearly. Understand Deeply. Decide Better.
> 看清问题本质，建立自己的思考系统。

MindCraft 是一个面向普通人的中文认知升级知识平台：用严谨而好读的文章，讲清认知科学、思维模型、底层逻辑、批判性思维、决策科学与个人成长，并提供一组可以实际使用的思考工具。

站点为静态单页应用（Vite + 原生 JavaScript，无前端框架），构建时通过 SSR 预渲染出每个路由的完整 HTML，可直接部署到 GitHub Pages 等静态托管服务。

## 内容与技术概览

- **60 篇深度文章**，覆盖 10 个知识栏目（认知基础、思维模型、底层逻辑、心理学与行为科学、决策思维、系统思考、学习方法、哲学与批判性思维、现实应用、人物与经典）。每篇文章包含小节正文、3 条核心要点、适用边界或常见误区、可执行练习与参考资料。
- **18 本经典书目**、3 个阅读阶段、7 个参考网站、10 个思维模型卡片、15 张原创内联 SVG 图表、18 张原创书籍封面。
- **8 个本地认知工具**（认知工具实验室 `/tools/`）：思维模型选择器、认知偏差自测（16 题）、决策分析器、决策日志、第一性原理分析器、学习计划生成器、逻辑论证检查器、每周认知练习（8 周循环）。
- **全站能力**：全站搜索（`/` 快捷键）、文章总览（筛选 / 标签 / 搜索 / 排序 / 分页，状态同步到 URL）、收藏、深色 / 浅色主题、阅读进度与目录定位、移动端抽屉导航、站内 404、面包屑与结构化数据。
- **SEO 与可访问性**：78 个预渲染 HTML 页面（含 `404.html`）、每页独立 `title` / `description` / `canonical` / Open Graph / JSON-LD、75 条 URL 的 `sitemap.xml`、`robots.txt`、语义化标签、跳至主内容链接、键盘可达的弹层与表单。
- **隐私**：无后端、无账号、无第三方统计或字体请求；收藏、主题偏好与工具输入全部保存在浏览器 `localStorage`。

## 快速开始

环境要求：Node.js 20（或 18+），npm。

```bash
npm install          # 安装依赖
npm run dev          # 本地开发（http://127.0.0.1:5173/mindcraft/）
npm run build        # 生产构建 + 静态预渲染（输出到 dist/）
npm run preview      # 预览构建产物（http://127.0.0.1:4180/mindcraft/）
```

> 站点 `base` 固定为 `/mindcraft/`，因此开发与预览地址都带有 `/mindcraft/` 路径前缀。

### 全部脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run build` | `vite build` 后执行 `scripts/build-static.mjs`，生成预渲染页面、`sitemap.xml` 与 `.nojekyll` |
| `npm run preview` | 在 `127.0.0.1:4180` 预览 `dist/` |
| `npm run check:content` | 内容完整性自检：文章数量、篇数、字数、小节、要点、参考文献覆盖等 |
| `npm run test:site` | 真实浏览器验收测试（需先 `npm run build`） |
| `npm run screenshots` | 生成桌面端与移动端交付截图到 `screenshots/`（需先 `npm run build`） |
| `npm run assets:images` | 可选：从 Wikimedia Commons 重新下载并压缩摄影图片（需要网络，日常开发无需运行） |

`test:site` 与 `screenshots` 会优先使用环境变量 `CHROME_PATH` 指定的浏览器，否则自动查找本机 Chrome / Edge，并通过 `playwright-core` 驱动，不需额外下载浏览器内核。测试与截图默认使用 `4180` / `4181` 端口，可通过 `MC_TEST_PORT`、`MC_SCREENSHOT_PORT` 覆盖。

## 目录结构

```text
mindcraft/
├─ index.html                 # SPA 外壳（含首屏主题脚本与 meta 占位）
├─ vite.config.js             # base: /mindcraft/，构建与预览端口
├─ public/                    # 静态资源：favicon、robots.txt、图片（照片 / 封面 / og）
├─ src/
│  ├─ main.js                 # 启动、URL 与应用路径互转、路由渲染、全局事件
│  ├─ render-route.js         # 路由匹配、按路由渲染并返回 meta 与 mount
│  ├─ static-render.js        # 供构建脚本使用的静态页面清单与渲染入口
│  ├─ components/             # header / footer / 卡片 / 图标 / 搜索浮层 / toast
│  ├─ data/                   # 站点配置、栏目、60 篇文章、书目、模型、参考文献、图片署名
│  ├─ pages/                  # 首页、文章、文章总览、栏目、书籍、工具、关于、搜索、收藏、404
│  ├─ scripts/                # store（localStorage）、theme、search、markdown、head、weekly 等
│  ├─ tools/                  # 8 个认知工具（每个导出 render() / mount()）
│  ├─ styles/                 # base.css（设计系统）、pages.css、tools.css
│  └─ data/articles/          # 按栏目拆分的文章数据（纯文本 + 少量 {{diagram:xxx}} 标记）
├─ scripts/
│  ├─ build-static.mjs        # 预渲染：注入 header/footer/正文/meta，生成 sitemap 与 .nojekyll
│  ├─ check-content.mjs       # 内容自检
│  ├─ make-covers.mjs         # 生成书籍封面 SVG
│  ├─ fetch-images.mjs        # 可选：抓取 / 压缩摄影图片并生成 og-cover
│  ├─ test-site.mjs           # 30 项浏览器验收测试
│  └─ screenshots.mjs         # 生成交付截图
├─ screenshots/               # 已生成的 18 张站点截图
├─ ASSETS.md                  # 图片、图标、字体与素材授权说明
└─ .github/workflows/deploy.yml  # GitHub Pages 自动构建与部署
```

## 数据与本地持久化

所有内容均为仓库内的静态 JavaScript 数据，文章正文中的图表以 `{{diagram:名称}}` 标记在渲染时替换为内联 SVG。

浏览器本地存储统一使用 `mindcraft:` 前缀：

- `mindcraft:favorites:v1`：收藏的文章 slug 列表
- `mindcraft:theme`：主题偏好（`light` / `dark`）
- `mindcraft:tool:*`：各认知工具的输入与进度（如 `mindcraft:tool:bias-quiz`、`mindcraft:tool:weekly-practice`）

清除浏览器站点数据即可重置全部工具记录与收藏，不需要注销或联网。

## 预渲染、SEO 与部署

- `npm run build` 会执行 `vite build`，再通过 Vite SSR 加载 `src/static-render.js`，为首页、文章总览、10 个栏目、60 篇文章、工具页、书籍页、关于页、收藏页、搜索页与 `404.html` 共 **78 个** HTML 页面写入完整正文、独立 head 元信息与 JSON-LD，并生成 `sitemap.xml`（75 条可索引 URL）与 `.nojekyll`。
- 客户端接管后，站内跳转由 History API 完成，不触发整页刷新；`src/scripts/head.js` 会同步更新 `title`、`description`、`canonical`、Open Graph 与 JSON-LD。
- 仓库已包含 `.github/workflows/deploy.yml`：推送到 `main` 分支（或手动触发）时，在 Actions 中安装依赖、执行 `check:content` 与 `build`，并将 `dist/` 发布到 GitHub Pages。需在仓库 Settings → Pages 中把 Source 设为 **GitHub Actions**。
- 站点默认绑定 `https://steque.github.io/mindcraft/`。若 Fork 后使用其他仓库名或自定义域名，请同步修改：
  - `vite.config.js` 的 `base`
  - `src/data/site.js` 的 `SITE.url`（以及 `src/pages/about.js` 中的关于页 URL）
  - `index.html` 中的 `canonical` / `og:url` / `og:image`
  - `public/robots.txt` 中的 `Sitemap`
  - `scripts/build-static.mjs` 中的站点域名，以及 `scripts/test-site.mjs` 中的断言

## 测试与截图

```bash
npm run check:content
npm run build
npm run test:site
npm run screenshots
```

- `test:site` 启动 `vite preview` 并用本机 Chrome/Edge 实测构建产物：静态资源与预渲染内容、全部 75 条 sitemap 路由（标题、canonical、描述、无 console/page error、无横向溢出）、站内路由与滚动位置、浏览器前进后退、栏目筛选、收藏与持久化、搜索浮层与搜索页、文章总览分页、书籍锚点、主题切换、移动端抽屉导航、8 个工具逐项交互与持久化、360px / 390px / 768px 横向溢出巡检等，共 30 项。
- `screenshots` 会把 18 张真实截图写入 `screenshots/`（桌面 1440×900、移动 390×844，含深色模式、整页长截图与移动端抽屉）。

## 内容原则与免责声明

- 认知偏差自测、逻辑论证检查器、思维模型选择器等工具只提供结构化的自我反思视角与启发式提示，**不构成心理诊断、人格测试、临床评估、法律或投资建议**。
- 书籍介绍、人物研究与方法工具均注明适用边界和常见误用；学习计划与每周练习仅为通用建议，请结合自身情况调整。
- 站内引用的论文、专著与机构资料可在每篇文章末尾查看。内容仅供学习与思考参考，重要决策请结合具体情境并咨询相应领域的专业人士。

## 许可与素材

站点原创文字、图表、封面、图标与界面设计的授权说明、第三方摄影素材的署名与来源，详见 [ASSETS.md](./ASSETS.md)。
