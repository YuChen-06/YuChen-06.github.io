# GitLab 公开活动

首页与 About 可以显示过去最多 366 天的 GitLab 活动颜色等级，日期按 UTC 计算。推送和议题等活动按事件统计。一条推送事件可能包含多次提交。

## GitLab 18.11 设置

1. 在 GitLab 的 **Edit profile** 查看 **Private profile**。如果希望访客能查看个人主页，取消勾选。保持 **Include private contributions on my profile** 关闭，避免 GitLab 原生日历把私有活动混进汇总。[GitLab 18.11 用户资料](https://archives.docs.gitlab.com/18.11/user/profile/)
2. 用未登录窗口访问个人主页及 `/users/<username>/calendar.json`。如果仍跳到登录页，请让实例管理员查看 **Admin → Settings → General → Visibility and access controls → Restricted visibility levels** 是否限制了 **Public**，并检查实例入口是否要求 SSO。限制 Public 会让个人主页只对登录用户可见。学校的实例可以保持原有策略，博客仍能用在校内生成的静态快照。[GitLab 18.11 可见性设置](https://archives.docs.gitlab.com/18.11/administration/settings/visibility_and_access_controls/)
3. 使用 GitLab 18.11 的 `GET /users/:id/events` 取得自己的活动时，从能访问学校实例的构建环境提供短期 `read_user` 与读取项目所需的最小权限令牌。脚本按作者过滤事件，并核对项目的 **Visibility level**。默认只接受 Public 项目。若你确认允许把学校 Private 项目的活动用于公开热力图，可在 GitHub Actions 的 **Variables** 中设置 `GITLAB_INCLUDE_PRIVATE_ACTIVITY=true`。此时只发布日期和颜色等级，项目地址、项目名、事件内容和仓库内容不会进入站点。该 API 缺少部分活动，例如合并请求事件，图表只反映所用数据源覆盖的活动。[GitLab 18.11 Events API](https://archives.docs.gitlab.com/18.11/api/events/)

贡献日历接口只返回每日合计，无法按项目核验。匿名访问成功可证明访客能获取日历，但本站的快照仍需独立核实活动来源。

## 探测与发布

匿名探测检查 GitLab 个人页、活动日历、用户 API 和版本 API 的 HTTP 状态。

```sh
GITLAB_PROFILE_URL=https://gitlab.example.org/username node scripts/probe-gitlab.mjs
```

探测结果只显示状态码，3xx 响应保留为跳转。GitLab 日历的可见性还受个人资料设置影响。

GitHub Actions 的 main 推送和手动构建也可以做同样的匿名探测。在仓库的 Actions Secret 中设置 `GITLAB_PROFILE_URL`，值为个人主页地址。探测过程不需要用户名、密码或令牌。

如果实例不开放匿名日历，可以在 Actions Secret 中设置 `GITLAB_ACTIVITY_TOKEN`。工作流运行 `scripts/refresh-gitlab-activity.mjs`，用令牌读取活动，再逐个核对项目的可见性。令牌不进入浏览器、静态文件或日志。若不设置 `GITLAB_INCLUDE_PRIVATE_ACTIVITY=true`，Private 项目会被跳过。设置后仍只生成匿名的日期等级快照。

将已获准发布的日期和颜色等级保存到 `src/data/gitlab-activity.json`。文件结构为 `{ "updated": "YYYY-MM-DD", "days": [{ "date": "YYYY-MM-DD", "level": 0 }] }`。等级依次对应 0、1–3、4–7、8–15、16 次以上活动。缺少可靠数据的日期留空。没有有效快照时，页面提示暂无法核实。更新失败时继续显示已批准快照的原更新时间。

仓库的 Pages workflow 会在 main 构建中调用 `scripts/refresh-gitlab-activity.mjs`。它接受 `GITLAB_PROFILE_URL`、Actions Secret `GITLAB_ACTIVITY_TOKEN` 和可选的 Actions Variable `GITLAB_INCLUDE_PRIVATE_ACTIVITY`。失败时不覆盖已有快照。令牌建议只授予 `read_user` 及读取项目所需的最小权限，不进入前端请求、产物或日志。

将原始事件和令牌留在有权限的导出环境。若之后配置自动刷新，令牌只通过构建环境的 Secret 提供。站点、仓库和日志里只发布批准的快照或探测状态。

2026-12-04 的本机匿名请求中，个人页和日历均返回 302，用户 API 返回 403，版本 API 返回 401。GitHub Actions 中个人页和日历请求失败，用户和版本 API 分别返回 403 和 401。当前没有能核实公开项目范围的活动快照。

GitHub 计数来源与更新方式见[公开贡献日历](github-activity.md)。
