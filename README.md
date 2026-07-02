# 📝 Markdown Reader

一个功能强大的本地 Markdown 阅读器 & 编辑器，基于 Electron + React 构建，支持 Mermaid 图表、代码高亮、Excalidraw 白板，以及一键发布到 GitHub 博客。

---

## ✨ 功能特性

### 📖 Markdown 渲染
- ✅ 完整 GFM（GitHub Flavored Markdown）语法支持
- ✅ **Mermaid 图表** — 流程图、时序图、类图、甘特图、饼图、状态图等
- ✅ **代码语法高亮** — 支持 190+ 种编程语言（基于 highlight.js）
- ✅ **Excalidraw 白板** — 内嵌手绘风格画图工具
- ✅ 表格、任务列表、脚注、数学公式（LaTeX）渲染
- ✅ 图片预览 & 外部链接点击

### ✏️ 双模式编辑
- ✅ **所见即所得（WYSIWYG）模式** — 实时可视化编辑，无需记忆 Markdown 语法
- ✅ **源码模式** — 传统 Markdown 源码编辑，适合高级用户
- ✅ 一键切换编辑 / 预览模式

### 📂 文件管理
- ✅ **文件树侧边栏** — 浏览文件夹内所有 Markdown 文件
- ✅ **可拖拽调整侧边栏宽度**（200px - 400px）
- ✅ 新建文件 / 删除文件 / 重命名文件
- ✅ 文件修改状态标记（未保存提示）
- ✅ **文件缓存机制** — 切换文件时保留编辑内容

### 🎨 主题定制
- ✅ **亮色 / 暗色模式** — 一键切换，跟随系统偏好
- ✅ **8 套预设主题**：
  - 靛蓝紫 · 翡翠绿 · 玫瑰红 · 琥珀橙
  - 天蓝色 · 深空灰 · 樱花粉 · 原木色
- ✅ **自定义主题色** — 自由调整强调色、背景色、侧边栏色、文字色、边框色
- ✅ 主题实时预览，所见即所得
- ✅ 设置持久化保存（localStorage）

### 📤 导出功能
- ✅ **导出 PDF** — 保留渲染样式，适合打印和分享
- ✅ **导出 HTML** — 独立 HTML 文件，可直接在浏览器打开
- ✅ **另存为** — 将当前内容保存到指定路径

### 🚀 发布到 GitHub
- ✅ **一键发布到 GitHub 仓库** — 将 Markdown 文章发布为博客
- ✅ 配置 GitHub Token、仓库、分支
- ✅ 自动创建文件路径
- ✅ 发布状态实时反馈

### 🔧 编辑增强
- ✅ **自动保存** — 可配置间隔（1/3/5/10/15/30 分钟），默认开启
- ✅ **撤回 / 重做**（Ctrl+Z / Ctrl+Y）
- ✅ **大纲导航** — 自动识别标题层级，点击快速跳转
- ✅ **字数统计** — 底部状态栏实时显示字符数 / 行数
- ✅ **拖放支持** — 直接拖拽 .md 文件或文件夹到窗口打开

### ⌨️ 快捷键
| 快捷键 | 功能 |
|--------|------|
| `Ctrl + N` | 新建文件 |
| `Ctrl + O` | 打开文件 |
| `Ctrl + Shift + O` | 打开文件夹 |
| `Ctrl + S` | 保存当前文件 |
| `Ctrl + Z` | 撤回 |
| `Ctrl + Y` | 重做 |

---

## 🚀 快速开始

### 下载安装（推荐）

前往 [Releases](https://github.com/jing-ddd/markdown-reader/releases) 页面下载最新版 `Markdown Reader Setup x.x.x.exe`，双击安装即可使用。

> 支持 Windows 系统，安装包约 150MB。

### 从源码运行

#### 环境要求
- **Node.js** >= 18
- **npm** 或 **pnpm**

#### 安装依赖
```bash
npm install
# 或
pnpm install
```

#### 开发模式
```bash
# 仅启动前端（浏览器模式，功能受限）
npm run dev

# 启动 Electron 桌面应用（完整功能）
npm run electron:dev
```

#### 构建打包
```bash
# 构建前端资源
npm run build

# 打包为 Windows 安装包（.exe）
npm run electron:build
```
> 打包输出在 `release/` 目录。

---

## 📖 使用指南

### 打开文件
1. 点击工具栏 **「新建」** 按钮创建空白 Markdown 文件
2. 通过菜单 `文件 → 打开文件`（`Ctrl+O`）打开单个 .md 文件
3. 通过菜单 `文件 → 打开文件夹`（`Ctrl+Shift+O`）打开整个文件夹
4. **直接拖拽** .md 文件或文件夹到应用窗口

### 编辑文档
- 点击 **「编辑」** 按钮进入编辑模式
- 默认使用 **WYSIWYG 模式**（所见即所得），点击源码按钮可切换到源码模式
- 编辑过程中，侧边栏文件旁会出现 **橙色圆点** 标记未保存
- 点击 **「预览」** 按钮查看渲染效果

### 导出文档
- 点击工具栏 **「另存为 / 导出」** 下拉菜单
- 选择 **「导出 PDF」** 保存为 PDF 文件
- 选择 **「导出 HTML」** 保存为独立网页

### 配置主题
1. 点击工具栏 **「🎨 设置」** 按钮
2. 从 8 套预设中选择喜欢的配色
3. 或点击「自定义主题」自由调整各颜色项
4. 切换 **亮色/暗色** 查看两种模式效果

### 发布到 GitHub 博客
1. 点击工具栏 **「发布」** 按钮
2. 首次使用需配置：
   - **GitHub Token**：在 GitHub Settings → Developer settings → Personal access tokens 创建（需要 repo 权限）
   - **仓库所有者**：你的 GitHub 用户名
   - **仓库名**：目标仓库（如 `blog`）
   - **分支**：目标分支（默认 `main`）
3. 填写文章路径（如 `posts/my-article.md`）
4. 点击「发布」

### 自动保存
- 默认 **每 5 分钟** 自动保存已修改的文件
- 在「设置」面板中可调整间隔或关闭自动保存

---

## 🛠 技术栈

| 技术 | 用途 |
|------|------|
| [Electron](https://www.electronjs.org/) | 桌面应用框架 |
| [React 18](https://react.dev/) | UI 框架 |
| [TypeScript](https://www.typescriptlang.org/) | 类型安全 |
| [Vite 5](https://vitejs.dev/) | 构建工具 |
| [TailwindCSS 3](https://tailwindcss.com/) | CSS 框架 |
| [marked](https://marked.js.org/) | Markdown 解析 |
| [Mermaid](https://mermaid.js.org/) | 图表渲染 |
| [highlight.js](https://highlightjs.org/) | 代码语法高亮 |
| [Excalidraw](https://excalidraw.com/) | 白板画图 |
| [React Icons](https://react-icons.github.io/react-icons/) | 图标库 |

---

## 📁 项目结构

```
markdown-reader/
├── electron/                # Electron 主进程
│   ├── main.js              # 主进程入口（窗口、菜单、IPC、GitHub API）
│   └── preload.js           # 预加载脚本（安全暴露 API）
├── src/                     # React 前端
│   ├── components/          # UI 组件
│   │   ├── FileTree.tsx     # 文件树侧边栏
│   │   ├── MarkdownEditor.tsx    # 源码编辑器
│   │   ├── MarkdownPreview.tsx   # Markdown 渲染预览
│   │   ├── WysiwygEditor.tsx     # 所见即所得编辑器
│   │   ├── Toolbar.tsx      # 顶部工具栏
│   │   ├── ThemeSettings.tsx # 主题设置面板
│   │   ├── Outline.tsx      # 大纲导航
│   │   ├── WordCount.tsx    # 字数统计
│   │   └── PublishDialog.tsx # GitHub 发布对话框
│   ├── styles/              # 样式文件
│   ├── utils/               # 工具函数
│   │   └── markdown.ts      # Markdown 渲染 & Mermaid 初始化
│   ├── App.tsx              # 主应用组件
│   ├── main.tsx             # 入口文件
│   └── types.d.ts           # TypeScript 类型定义
├── package.json
├── vite.config.js
├── tailwind.config.js
└── tsconfig.json
```

---

## 📄 License

MIT

---

**作者：** [jing-ddd](https://github.com/jing-ddd)
