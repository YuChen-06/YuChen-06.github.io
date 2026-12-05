# 评论与统计

博客通过 GitHub Pages 发布静态 Astro 产物。需要时，在仓库 **Settings → Secrets and variables → Actions → Variables** 添加下列公开配置。修改变量后，从 `main` 运行 **Blog Pages** 工作流。移除对应变量并重新构建即可撤下该功能。

| 功能 | Actions 变量 | 用途 |
| --- | --- | --- |
| Waline 评论与阅读量 | `PUBLIC_WALINE_SERVER_URL` | 已部署的 Waline 服务 HTTPS 地址。已发布文章按 URL 路径保存评论和阅读量。 |
| Umami 访问统计 | `PUBLIC_UMAMI_SCRIPT_URL` 和 `PUBLIC_UMAMI_WEBSITE_ID` | Umami 网站设置提供的 HTTPS tracker 地址与网站 UUID。生产构建中由浏览器加载。 |
| Substats 粉丝数 | `PUBLIC_SUBSTATS_ENABLED=true` | 构建时读取本站已公开的 GitHub 账号粉丝数。请求失败时省略数字。 |

Waline 需要已部署的服务和独立的数据存储。配置服务允许接收本站域名发来的请求，并在管理端设置审核。Waline 页面键为文章 pathname，因此站点换域名时，同一路径继续使用同一条评论线程。Waline 客户端从 jsDelivr 加载固定版本。Umami 需要独立实例或已有托管账户，站点访问统计可以在其后台查看。服务地址、网站 UUID 和浏览器请求可被访客看到。服务管理令牌、数据库凭据应留在对应服务的环境中。

实现参考 Arthals-Ink 的文章评论、页头统计和 About 粉丝卡片。 [Arthals-Ink 源码](https://github.com/zhuozhiyongde/Arthals-Ink/tree/02b4aebb9dffac830ba78fbf8229c3524a69e31e/src)
