# Yc

个人博客与项目索引。 [Blog](https://ychub.xyz/blog/) · [Projects](https://ychub.xyz/projects/) · [Links](https://ychub.xyz/links/) · [About](https://ychub.xyz/about/) · [RSS](https://ychub.xyz/rss.xml)

## 本地开发

使用 Node.js 24 和 `package.json` 指定的 Bun 版本。

```sh
bun install --frozen-lockfile --registry https://registry.npmjs.org
bun run dev
```

正式构建、检查和预览。

```sh
bun test scripts
bun audit --registry https://registry.npmjs.org
bun run build
python3 scripts/check-pages.py
bun run preview
```

## 内容

- 中文使用原有路径，英文使用 `/en/`。两个版本共用页面组件、搜索索引与 RSS。导航语言开关链接到对应页面。文章以实际文章语言和原地址发布。
- 站点设置在 [`src/site.config.ts`](src/site.config.ts)，项目资料在 [`src/data/projects.ts`](src/data/projects.ts)。
- Papers 页分论文成果和阅读笔记。通过 [`src/pages/papers/index.astro`](src/pages/papers/index.astro) 添加获准公开的条目及原文链接。
- 在 `src/content/blog/` 添加 Markdown 或 MDX，填写 `title`、`description` 和实际 `publishDate`。用 `language: zh-CN` 或 `language: en` 标明文章语言。后续修订填写 `updatedDate`，待定稿内容设 `draft: true`。
- [旧内容迁移清单](docs/content-migration.md)记录路径和日期依据。首页和 About 的热力图使用 [GitHub 公开日历](docs/github-activity.md)和已批准公开的 [GitLab 活动快照](docs/gitlab-activity.md)。
- Links 页的 Friend Circle 由 Friend Circle Lite 生成数据。[更新流程](docs/friend-circle.md)记录公开来源、导入和回退方式。设计参考笔记放在本地忽略目录 `Refs/`。
- [评论与统计](docs/blog-services.md)记录 Waline、Umami 和 Substats 的部署配置。
- 页脚邮件入口读取公开的 Actions 仓库变量 `PUBLIC_CONTACT_EMAIL`。填写完整邮箱地址后随站点发布。
- 本地研究资料放在 `Refs/`，开发笔记放在 `docs/local/` 或使用 `.local.md` 后缀。这些路径由 Git 忽略。

## 发布与回滚

通过本地检查后直接提交并推送到 `main`。推送到 `main` 或从 `main` 手动运行工作流时，GitHub Actions 会构建、检查并发布到 GitHub Pages。自定义域名的切换和回滚见[域名迁移说明](docs/domain-cutover.md)。

如需用分支协作，先确认改动已合并，再清理分支。GitHub 会自动清理已合并 PR 的源分支。用 `git fetch --prune origin` 同步远端分支列表。`archive/*` 标签用于保留旧版与回滚点。

发布后若需回滚，在最新的 `main` 上运行 `git revert <需撤销的提交>`，将回滚提交推送到 `main`。同一工作流会重新构建和发布。更早的站点在 `archive/pre-astro-pure`，使用该版本时须恢复 Pages 的 `main:/docs` 发布方式。

## 主题与许可

站点改编自 CWorld 的 [Astro Theme Pure](https://github.com/cworld1/astro-theme-pure/tree/ed7d65b424333271955ba2ff8e9d8832a6bbdfb4)，模板发布版为 `v4.1.6`，npm 主题依赖锁定为 `astro-pure@1.4.9`。本站调整了页面、站点设置、静态部署和内容元数据，并为系统主题监听和中英文统一搜索索引保留 [本地补丁](patches/astro-pure@1.4.9.patch)。

主题代码采用 [Apache-2.0](LICENSE)，许可文本随构建产物分发。原创文章许可见 About。锁文件通过 Bun 管理并在 CI 冻结安装。当前依赖覆盖将 Pure 及其 MDX 依赖对齐到同一 Astro 7 版本，升级时应一起复验。
