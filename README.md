# 雨晨的博客

记录农业计算机视觉、三维重建和开源项目中的学习与实践。

[主页](https://yuchen-06.github.io/) · [文章](https://yuchen-06.github.io/blog/) · [关于](https://yuchen-06.github.io/about/) · [RSS](https://yuchen-06.github.io/rss.xml)

## 本地开发

使用 Node.js 24 和 `package.json` 中指定的 Bun 版本。

```sh
bun install --frozen-lockfile
bun run dev
```

正式构建和搜索预览：

```sh
bun run build
python3 scripts/check-pages.py
bun run preview
```

## 内容与发布

- 站点名称、导航和社交链接在 [`src/site.config.ts`](src/site.config.ts)。个人简介在 [`src/pages/about/index.astro`](src/pages/about/index.astro)。
- 在 [`src/content/blog/`](src/content/blog/) 添加 Markdown 或 MDX。文章至少需要 `title`、`description` 和 `publishDate`。可以从 [首篇文章](src/content/blog/site-relaunch.md) 复制格式。
- GitHub Pages 使用 GitHub Actions 发布。推送到 `main` 后，工作流检查类型、构建静态文件、验证链接和订阅，再发布 `dist/`。
- 迁移前的站点在 `archive/pre-astro-pure` 标签中。回滚部署时，可还原该版本并将 Pages 来源恢复为 `main:/docs`。

## 主题来源

站点代码改编自 [Astro Theme Pure](https://github.com/cworld1/astro-theme-pure/tree/ed7d65b424333271955ba2ff8e9d8832a6bbdfb4)，使用 `astro-pure` 1.4.9。本站调整了静态部署、站点设置、首页和关于页、文章信息及中文文案。主题代码见 [Apache 2.0 许可](LICENSE)。
