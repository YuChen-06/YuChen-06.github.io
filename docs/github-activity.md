# GitHub 公开贡献

首页与 About 使用 GitHub 个人资料页匿名访客可见的贡献日历。计数沿用 GitHub 的贡献定义和日期。如在 GitHub 资料设置中启用显示匿名私有贡献，这些公开可见的汇总数字也会包含在日历中。参见 [GitHub 的贡献可见性说明](https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/managing-contribution-settings-on-your-profile/publicizing-or-hiding-your-private-contributions-on-your-profile)。

GitHub Actions 在 main 构建和每日定时构建时匿名读取日历。检查日期完整性和每日计数后，构建只保留最近最多 366 天的日期、公开计数、合计与获取日期。页面支持鼠标、触屏和键盘查看每日计数。如果 GitHub 无法访问，或修改了公开日历的 HTML 格式，构建使用仓库中带日期的快照。页面加载数据无需浏览器访问 GitHub。

本地可刷新仓库中的快照。

```sh
python3 scripts/refresh-github-activity.py
```

在当前开发环境，也可通过本机代理请求 GitHub。

```sh
https_proxy=http://127.0.0.1:7890 python3 scripts/refresh-github-activity.py
```
