# 素材与授权说明（ASSETS）

MindCraft 在运行时**不加载任何外部图片、字体或脚本**：页面中出现的照片、封面、图表、图标与字体全部随站点本地提供。本文档记录各项素材的来源与授权状态。

## 1. 摄影作品（10 张，位于 `public/images/photos/`）

以下照片均来自 [Wikimedia Commons](https://commons.wikimedia.org/)，由构建流程下载并缩放、压缩为 WebP 后本地存储；页面中的图片署名与「关于」页的图片来源表由 `src/data/photos.js` 驱动。

| 本地文件 | 原标题 | 作者 / 来源 | 授权 | 来源页面 |
| --- | --- | --- | --- | --- |
| `library-portico.webp` | The Portico Library Reading Room | Michael D Beckwith | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | <https://commons.wikimedia.org/wiki/File:The_Portico_Library_Reading_Room.jpg> |
| `library-main-hall.webp` | LOC Main Reading Room Highsmith | Carol M. Highsmith / Library of Congress | Public domain（[LOC Free to Use](https://www.loc.gov/free-to-use/)） | <https://commons.wikimedia.org/wiki/File:LOC_Main_Reading_Room_Highsmith.jpg> |
| `lab-researcher.webp` | Researcher at work in her laboratory | axventura | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | <https://commons.wikimedia.org/wiki/File:Researcher_at_work_in_her_laboratory.jpg> |
| `observing-galaxy.webp` | Admiring the Galaxy | ESO / A. Fitzsimmons | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | <https://commons.wikimedia.org/wiki/File:Admiring_the_Galaxy.jpg> |
| `science-telescope.webp` | ESO-VLT-Laser-phot-33a-07 | ESO / Y. Beletsky | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | <https://commons.wikimedia.org/wiki/File:ESO-VLT-Laser-phot-33a-07.jpg> |
| `reading-vintage.webp` | Reading a vintage book while relaxing indoors | Shixart1985 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | <https://commons.wikimedia.org/wiki/File:Reading_a_vintage_book_while_relaxing_indoors.jpg> |
| `reading-couch.webp` | Reading a book while sitting on a couch | Shixart1985 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | <https://commons.wikimedia.org/wiki/File:Reading_a_book_while_sitting_on_a_couch.jpg> |
| `library-qarawiyine.webp` | Qarawiyine library reading room (edited) | Maureen from Buffalo, USA（Robert Prazeres 修整） | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | <https://commons.wikimedia.org/wiki/File:Qarawiyine_library_reading_room_(589089843)_(edited).jpg> |
| `library-chetham.webp` | Chetham's Library Reading Room | Michael D Beckwith | [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | <https://commons.wikimedia.org/wiki/File:Chethams_Library_Reading_Room.jpg> |
| `library-chartes.webp` | École des chartes – Library reading-room | Marie-Lan Nguyen | [CC BY 2.5](https://creativecommons.org/licenses/by/2.5/) | <https://commons.wikimedia.org/wiki/File:Ecole_des_chartes_-_Library_reading-room.jpg> |

说明：

- 对照片所做的修改限于裁剪、缩放、格式转换为 WebP 与适度压缩，未改变作品原意；CC BY 系列素材的署名、授权名称与来源链接同时展示在站内「关于」页对应图片说明及页面图片署名中。
- `public/images/og-cover.jpg` 为站点社交分享封面，使用 `scripts/fetch-images.mjs` 基于上述摄影素材与品牌文字离线合成，属本站原创合成图。
- 图片仅在页面内展示，不提供原图打包下载；如需复用第三方照片，请以来源页面标注的授权条款与作者要求为准。

## 2. 原创内容与图形

| 素材 | 位置 / 生成方式 | 说明 |
| --- | --- | --- |
| 60 篇文章正文、要点与参考资料 | `src/data/articles/*.js` | 站内原创中文内容；所引论文、专著与机构资料见 `src/data/references.js` 及各篇文章末尾，仅作学术引用与延伸阅读，不复制原文。 |
| 15 张概念图表 | `src/scripts/markdown.js` 中的内联 SVG | 站内原创绘制，随文章正文内联渲染，无外部图片依赖。 |
| 18 张书籍封面 | `public/images/covers/*.svg`，由 `scripts/make-covers.mjs` 生成 | 站内原创的抽象封面设计，并非对应出版社的真实书封，仅用于书目索引与视觉区分。 |
| 界面图标与品牌标识 | `src/components/icons.js`、`src/components/header.js`、`public/favicon.svg` | 站内原创内联 SVG，采用线性图标风格。 |
| 界面样式与版式设计 | `src/styles/base.css`、`pages.css`、`tools.css` | 站内原创设计系统（暖纸色、深林绿、衬线标题与无衬线正文），无第三方 UI 框架或模板。 |
| 交付截图 | `screenshots/*.png` | 由 `scripts/screenshots.mjs` 驱动本机 Chrome/Edge 访问构建产物后截取，内容为本站真实页面。 |

## 3. 字体

站点不包含也不下载任何 Web 字体文件，全部使用系统字体栈（见 `src/styles/base.css` 中的 `--serif`、`--sans`、`--mono`）：

- 衬线标题：Iowan Old Style、Palatino Linotype / Palatino、Georgia、Noto Serif SC / Source Han Serif SC、Songti SC / STSong / SimSun 等。
- 无衬线正文与界面：系统 UI 字体、PingFang SC、Hiragino Sans GB、Microsoft YaHei、Noto Sans SC 等。
- 等宽：`ui-monospace`、SFMono-Regular、Menlo、Consolas 等。

实际显示效果取决于访问者操作系统已安装的字体，因此不会产生字体授权分发问题。

## 4. 开源依赖（仅开发与构建期）

以下依赖只用于开发、构建、预渲染或测试，不会被打包进运行时代码（Vite 打包产物仅包含本项目源码与 CSS）：

| 依赖 | 用途 | 许可 |
| --- | --- | --- |
| [Vite](https://vite.dev/) | 开发服务器、生产构建、SSR 加载预渲染 | MIT |
| [sharp](https://sharp.pixelplumbing.com/) | `scripts/fetch-images.mjs` 中可选的图片缩放与 WebP / JPEG 压缩 | Apache-2.0 |
| [playwright-core](https://playwright.dev/) | `test-site.mjs` 与 `screenshots.mjs` 驱动本机浏览器进行验收测试与截图 | Apache-2.0 |

## 5. 使用与转载

- 站内原创文章、图表与设计成果的转载、引用或二次使用，请注明来源「MindCraft（https://steque.github.io/mindcraft/）」并保留原文链接。
- 第三方摄影素材的授权以本文件表格及 Wikimedia Commons 来源页面为准；如对署名或使用方式有疑问，请通过仓库 Issue 联系维护者。
- 站内提到的书籍、论文、机构与人物仅作知识介绍与评论，相关商标与著作权归各自权利人所有。
