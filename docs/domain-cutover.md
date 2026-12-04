# ychub.xyz 域名迁移

个人博客由 GitHub Pages 托管，目标主域名是 `ychub.xyz`。经济数学协会站迁至 `matheco.ychub.xyz`。

2026-12-04 的检查确认，`ychub.xyz/*` 的 Workers 路由负责协会招新页。`matheco.ychub.xyz` 已绑定到同一个生产 Worker，并通过权威 DNS 和 HTTPS 首页检查。`hau-matheco.ychub.xyz` 绑定到协会预览 Worker。根域和 `www.ychub.xyz` 同时存在 Cloudflare Pages 绑定，`www` 当前显示独立入口页。博客的 GitHub Pages 使用 Actions 发布，当前还未绑定自定义域名。

## 切换顺序

1. 在 Cloudflare 备份根域的 DNS 记录及代理状态、Cloudflare Pages 根域绑定和生产 Worker 根域路由。确认可以逐项恢复。DNS 记录读取返回 403 时暂停切换，直到能通过 API 或控制台备份。
2. 协会站的报名接口和 Turnstile 校验目前只接受生产 Worker 的 `PUBLIC_ORIGIN=https://ychub.xyz`。新子域的 HTTPS、首页、静态资源和报名表已验证；空请求在旧地址通过来源校验后返回 415，在新地址因来源不符返回 403。切根域前，让 Worker 在迁移期显式接受这两个站点，并验证新地址的报名流程。验收后将 `PUBLIC_ORIGIN` 改为 `https://matheco.ychub.xyz`，同步收紧来源和 Turnstile 校验。通过空请求检查来源时不会写入报名数据。
3. 在 GitHub 用户设置中用 TXT 验证 `ychub.xyz` 的归属，保持该 TXT 记录。随后在博客仓库 Settings → Pages 中添加 `ychub.xyz` 为自定义域名。Actions 发布不需要仓库里的 `CNAME` 文件。
4. 解除 Cloudflare Pages 的根域绑定和协会生产 Worker 的根域路由。将 Cloudflare 根域的 Web 记录切到 [GitHub Pages 公布的 apex 记录](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site#configuring-an-apex-domain)，初次验证时使用 DNS only。保留 `www` 的独立入口页、协会子域绑定以及 MX 等邮件记录。
5. GitHub Pages 通过 DNS 检查并签发证书后，开启 Enforce HTTPS。设置仓库 Actions 变量 `BLOG_SITE_ORIGIN=https://ychub.xyz`，从 `main` 手动运行 Blog Pages。确认根域是 Yc、协会子域是招新页，旧 GitHub Pages 入口按预期跳转。检查首页和内部路径、canonical、RSS、sitemap、robots、静态资源和 HTTPS。

提早预览新域名构建时，在本地用 `BLOG_SITE_ORIGIN=https://ychub.xyz` 运行 `bun run build` 和 `python3 scripts/check-pages.py`。仓库变量为空时，构建仍使用 GitHub Pages 默认域名。

## 回滚

如根域切换失败，恢复备份的 Cloudflare Pages 根域绑定、Web DNS 及代理状态、协会生产 Worker 根域路由和报名来源配置。在 GitHub Pages 设置中解除自定义域名，移除 `BLOG_SITE_ORIGIN`，然后从 `main` 重新发布。确认根域与 `matheco.ychub.xyz` 提供协会页面，同时用 GitHub Pages 原地址访问博客。若需回滚博客代码，按 README 的方式撤销相应提交再发布。
