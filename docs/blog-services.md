# 评论与统计

博客通过 GitHub Pages 发布静态 Astro 产物。需要时，在仓库 **Settings → Secrets and variables → Actions → Variables** 添加下列公开配置。修改变量后，从 `main` 运行 **Blog Pages** 工作流。移除对应变量并重新构建即可撤下该功能。

| 功能 | Actions 变量 | 用途 |
| --- | --- | --- |
| Waline 评论与阅读量 | `PUBLIC_WALINE_SERVER_URL` | `https://comments.ychub.xyz`。Links 按 `/links/` 保存评论，文章按各自路径保存评论和阅读量。 |
| Umami 访问统计 | `PUBLIC_UMAMI_SCRIPT_URL` 和 `PUBLIC_UMAMI_WEBSITE_ID` | Umami 网站设置提供的 HTTPS tracker 地址与网站 UUID。生产构建中由浏览器加载。 |
| Substats 粉丝数 | `PUBLIC_SUBSTATS_ENABLED=true` | 构建时读取本站已公开的 GitHub 账号粉丝数。请求失败时省略数字。 |

## Waline

`cloudflare/waline/` 使用固定版本的 `@waline/worker`、Wrangler 和独立 D1 数据库。Cloudflare Worker `yc-waline` 仅服务 `comments.ychub.xyz`，接收来自主站、GitHub Pages 和管理后台的请求。Links 区可通过评论或 GitHub Issues 申请友链，访客评论经审核后才显示。后台位于 `https://comments.ychub.xyz/ui/`。

首次部署时先迁移数据库并初始化管理员，再开通域名。Waline 会将首个注册账号设为管理员。`JWT_TOKEN` 保存在 Worker Secret 中，更新时沿用原值。后续维护从仓库根目录运行 `npm ci --prefix cloudflare/waline`，再运行 `npm run deploy --prefix cloudflare/waline`。下线评论时删除 Pages 变量并重新发布，D1 数据可保留。Waline 客户端和管理界面从 jsDelivr 加载固定版本。

Umami 需要独立实例或已有托管账户，站点访问统计可以在其后台查看。服务地址、网站 UUID 和浏览器请求可被访客看到。服务管理令牌、数据库凭据保存在各服务的环境中。

实现参考 Arthals-Ink 的文章评论、页头统计和 About 粉丝卡片。 [Arthals-Ink 源码](https://github.com/zhuozhiyongde/Arthals-Ink/tree/02b4aebb9dffac830ba78fbf8229c3524a69e31e/src)
