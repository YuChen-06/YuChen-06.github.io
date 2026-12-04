# GitLab 公开活动

About 页可选显示每天的 GitLab 事件合计。统计日期按 UTC 计算，数据覆盖最近一次更新前最多 366 天。事件可以包括推送、议题和合并请求等 GitLab 贡献动作。一次推送可能包含多次提交。

匿名探测检查 GitLab 个人页、活动日历、用户 API 和版本 API 的 HTTP 状态。

```sh
GITLAB_PROFILE_URL=https://gitlab.example.org/username node scripts/probe-gitlab.mjs
```

探测结果只显示状态码，3xx 响应保留为跳转。GitLab 日历的可见性还受个人资料设置影响。

GitHub Actions 的 main 推送和手动构建也可以做同样的匿名探测。在仓库的 Actions Secret 中设置 `GITLAB_PROFILE_URL`，值为个人主页地址。探测过程不需要用户名、密码或令牌。

只有在确认来源的项目是公开的、活动属于本人、用户同意公布每日合计后，才将审核过的汇总放进 `src/data/gitlab-activity.json`。文件结构为 `{ "updated": "YYYY-MM-DD", "days": [{ "date": "YYYY-MM-DD", "count": 0 }] }`。无数据的日期留空，已核实的零活动日可填 0。组件只用通过校验的静态数据绘制热力图，缺失或无效时提示无法核实数据。更新失败时保留已批准的快照，并继续显示原快照的更新时间。

如有新的构建脚本需要鉴权，在 GitHub Actions Secret 中提供最小权限凭据。构建产物和日志只保留经过审核的日期与计数，浏览器通过静态 HTML 读取。先确认过滤器会排除私有项目及可见性不明的事件，再汇总。

2026-12-04 的本机匿名请求中，个人页和日历均返回 302，用户 API 返回 403，版本 API 返回 401。GitHub Actions 的四项请求均不可达。当前没有能核实公开项目范围的活动快照。

GitHub 计数来源与更新方式见[公开贡献日历](github-activity.md)。
