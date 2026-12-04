# 雨晨的个人博客

记录学习、科研与开源项目的笔记。博客使用 Astro 生成静态页面，由 GitHub Pages 托管。

[首页](https://yuchen-06.github.io/) · [文章](https://yuchen-06.github.io/blog/) · [关于我](https://yuchen-06.github.io/about/) · [RSS](https://yuchen-06.github.io/rss.xml)

## 本地预览

使用 Node.js 22 和 npm，先克隆仓库，再安装锁定的依赖：

```bash
git clone https://github.com/YuChen-06/YuChen-06.github.io.git
cd YuChen-06.github.io
npm ci
npm run dev
```

打开终端显示的本地地址。日常编辑用 `npm run dev`；要看正式构建效果，执行 `npm run build`，再运行 `npm run preview`。

## 写文章

在 [`src/pages/posts/`](src/pages/posts/) 新建 Markdown 文件，文件名即文章路径。例如 `research-notes.md` 对应 `/posts/research-notes/`。可以复制一篇现有文章，也可以从下面的元信息开始：

```yaml
---
layout: ../../layouts/MarkdownPostLayout.astro
title: "一篇新的笔记"
pubDate: 2026-12-04
description: "用一句话介绍本文。"
author: "Yuchen Meng"
tags: ["科研笔记"]
---
```

如需头图，参考现有文章填写 `image.url` 和 `image.alt`。自己的图片放在 `public/`，用以 `/` 开头的站内路径引用。

## 提交与发布

1. 改 `src/` 或 `public/`；不要直接编辑 `docs/` 中的生成文件。
2. 执行 `npm run build`，将更新后的 `docs/` 和源码放在同一个 PR。可用 `npm run preview` 检查受影响的页面。
3. Pages CI 检查提交的产物和重新构建的站点，包括站内链接、RSS 地址和 WebGL 回退测试。合并后，GitHub Pages 从 `main` 的 `/docs` 发布。

当前使用 GitHub Pages 的默认地址，不需要 `CNAME`、专用发布分支或构建凭据。

| 位置 | 用途 |
| --- | --- |
| `src/pages/` | 页面、Markdown 文章和 RSS |
| `src/layouts/`、`src/components/` | 页面布局和可复用组件 |
| `public/` | 静态图片、图标等资源 |
| `docs/` | Pages 发布用的生成文件 |
