# Markdown阅读器

一个本地Markdown阅读器，支持Mermaid图表展示。

## 功能特性

- ✅ Markdown渲染（支持GFM语法）
- ✅ Mermaid图表（流程图、时序图、饼图、甘特图等）
- ✅ 文件浏览器（侧边栏文件树）
- ✅ 主题切换（亮色/暗色）
- ✅ 编辑功能（实时预览）
- ✅ 导出功能（PDF/HTML）

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
# 仅前端（浏览器模式）
npm run dev

# Electron桌面应用
npm run electron:dev
```

### 构建打包

```bash
# 构建前端
npm run build

# 打包Electron应用
npm run electron:build
```

## 快捷键

| 快捷键 | 功能 |
|--------|------|
| Ctrl+O | 打开文件 |
| Ctrl+Shift+O | 打开文件夹 |
| Ctrl+S | 保存文件 |

## 项目结构

```
markdown-reader/
├── electron/           # Electron主进程
│   ├── main.js        # 主进程入口
│   └── preload.js     # 预加载脚本
├── src/               # React前端
│   ├── components/    # 组件
│   ├── styles/        # 样式
│   ├── utils/         # 工具函数
│   ├── App.tsx        # 主应用
│   └── main.tsx       # 入口文件
├── package.json
└── vite.config.js
```

## 技术栈

- Electron - 桌面应用框架
- React - UI框架
- Vite - 构建工具
- TailwindCSS - CSS框架
- marked - Markdown解析
- mermaid - 图表渲染