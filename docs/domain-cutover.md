# ychub.xyz 域名迁移

个人博客由 GitHub Pages 托管，目标主域名是 `ychub.xyz`。经济数学协会站迁至 `matheco.ychub.xyz`。

2026-12-04 的检查中，`ychub.xyz` 和 `hau-matheco.ychub.xyz` 均返回协会招新页，`www.ychub.xyz` 返回另一页面，`matheco.ychub.xyz` 尚无 DNS 解析。公开 DNS 显示的是 Cloudflare 代理地址，不能据此判断协会站使用哪个项目或源站。博客的 GitHub Pages 使用 Actions 发布，当前未绑定自定义域名。

## 切换顺序

1. 在 Cloudflare 确认目前服务根域的协会项目或源站，备份根域 DNS 记录及代理、项目域名和路由设置。确认根域现有设置可以恢复。
2. 将 `matheco.ychub.xyz` 添加到同一协会站。如果协会站使用 Cloudflare Pages，在项目的 Custom domains 中添加。如果使用 Workers 或其他源站，使用其实际服务绑定的方式。验收新地址的 HTTPS、招新页、静态资源与主要功能后，再切换根域。
3. 在 GitHub 用户设置中用 TXT 验证 `ychub.xyz` 的归属，保持该 TXT 记录。随后在博客仓库 Settings → Pages 中添加 `ychub.xyz` 为自定义域名。Actions 发布不需要仓库里的 `CNAME` 文件。
4. 将 Cloudflare 根域的 Web 记录切到 [GitHub Pages 公布的 apex 记录](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site#configuring-an-apex-domain)。初次验证时使用 DNS only。处理与根域冲突的旧 Web 绑定。暂停变更 `www`，它当前承载另一个页面。MX 和其他邮件记录应保留。
5. GitHub Pages 通过 DNS 检查并签发证书后，开启 Enforce HTTPS。设置仓库 Actions 变量 `BLOG_SITE_ORIGIN=https://ychub.xyz`，从 `main` 手动运行 Blog Pages。确认根域是 Yc、协会子域是招新页，旧 GitHub Pages 入口按预期跳转。检查首页和内部路径、canonical、RSS、sitemap、robots、静态资源和 HTTPS。

提早预览新域名构建时，在本地用 `BLOG_SITE_ORIGIN=https://ychub.xyz` 运行 `bun run build` 和 `python3 scripts/check-pages.py`。仓库变量为空时，构建仍使用 GitHub Pages 默认域名。

## 回滚

如根域切换失败，恢复第一步记录的协会根域绑定和 Web DNS，在 GitHub Pages 设置中解除自定义域名，移除 `BLOG_SITE_ORIGIN`，然后从 `main` 重新发布。确认根域仍提供协会页面，同时用 GitHub Pages 原地址访问博客。若需回滚博客代码，按 README 的方式撤销合入的变更再发布。
