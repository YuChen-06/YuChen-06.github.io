# ychub.xyz 域名迁移

自 2026-12-05 起，`ychub.xyz` 是 Yc 博客主站，`matheco.ychub.xyz` 是经济数学协会招新站。两个站点均使用现有 Cloudflare HTTPS。

- GitHub Actions 每次发布同一份静态博客到 GitHub Pages。仓库变量 `BLOG_SITE_ORIGIN=https://ychub.xyz` 生成主站的 canonical、RSS 和 sitemap。
- GitHub 账号已验证 `ychub.xyz` 的归属。保留 Cloudflare 上的 GitHub Pages 验证 TXT 记录。
- Cloudflare Worker `yc-blog-edge` 将博客的 GET 和 HEAD 请求交给 `yuchen-06.github.io`，保留静态文件状态码。GitHub Pages 原地址可直接访问。浏览器 Cookie 和认证头不会转发到 GitHub。
- `www.ychub.xyz` 临时跳转到主域，保留路径与查询参数。现有 DNS 和 Pages 绑定继续作为 Cloudflare 路由入口。
- 协会招新站继续由 `henau-economic-mathematics` 和同一个 D1 数据库服务。后台的 Access 保护使用新域。

## 发布

博客内容照常推送 `main`。只有修改路由逻辑时，才使用 Wrangler 4.170.0 发布 `cloudflare/wrangler.jsonc`。先用 `--dry-run` 检查包，再用有 Workers 和路由权限的 Cloudflare 登录发布。GitHub Actions 不需要 Cloudflare 凭据。

博客 Worker 只对 `/_astro/` 中带内容哈希的文件启用额外缓存。成功响应在边缘缓存 24 小时，浏览器可保留一年。错误响应不缓存。HTML、RSS 和 Pagefind 入口沿用源站的缓存策略。

## 回滚

切换前的根域路由和各域绑定已在本地忽略目录中备份。要恢复切换前的协会根域，先恢复协会 Worker 的双域版本和对应 Access 路径，再把 Cloudflare 的 `ychub.xyz/*` 指回 `henau-economic-mathematics`。检查根域和子域的报名配置、后台登录跳转及博客原地址。回滚站点代码可在对应仓库撤销提交后重新发布。DNS、邮件记录和 D1 不需要回滚。
