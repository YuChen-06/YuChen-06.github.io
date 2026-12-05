# 更新 Friend Circle

友链卡片参考 [Axi 的 Links 页面](https://axi404.top/links)和 [Arthals 的友链组件](https://github.com/zhuozhiyongde/Arthals-Ink/blob/02b4aebb9dffac830ba78fbf8229c3524a69e31e/src/components/links/FriendList.astro)。两位作者在各自的友链申请区提供了公开头像：[Axi](https://axi404.top/avatar/avatar.png)、[Arthals](https://cdn.arthals.ink/Arthals.png)。本站将头像压缩为本地 WebP，沿用已确认的两个站点和本站撰写的简介。

Links 页构建时读取 `src/data/friend-circle.json`，展示最多 12 篇文章及快照时间。原始 RSS 日期来自各站发布字段，缺少该字段时，上游会使用 RSS 的更新时间。日期和快照时间按 UTC+8 显示。

使用 [Friend Circle Lite](https://github.com/willow-god/Friend-Circle-Lite/tree/0d42db28e5465c60182e23cc8fb2b65fe40842b3) 的固定提交 `0d42db28e5465c60182e23cc8fb2b65fe40842b3` 生成 `all.json`。抓取程序由 Qinyang Liu 维护，采用 [MIT 许可](https://github.com/willow-god/Friend-Circle-Lite/blob/0d42db28e5465c60182e23cc8fb2b65fe40842b3/LICENSE)。本站自行渲染页面。

## 抓取和导入

1. 准备一个仅包含已确认公开来源的 JSON 文件，格式为 `{"friends": [["站点名称", "站点 URL", "头像 URL"]]}`。暂无批准来源时将本站快照保留为 `null`。抓取时使用可供 Friend Circle Lite 读取的 HTTP 地址，也可以用本机回环地址。
2. 在 `Refs/Friend-Circle-Lite/` 单独检出上述上游版本。从博客根目录运行以下命令，用 uv 和带哈希的锁文件建立已在 Linux x86_64 验证的 Python 3.12 环境。

   ```sh
   uv venv --python 3.12 Refs/Friend-Circle-Lite/.venv
   uv pip sync --python Refs/Friend-Circle-Lite/.venv/bin/python \
     --require-hashes scripts/friend-circle.requirements.lock
   ```

   将上游检出目录内的 `conf.yaml` 替换为以下配置，将 `json_url` 指向自己的名单。如采用回环地址，可在另一个终端运行 `python3 -m http.server 8000 --bind 127.0.0.1 --directory Refs/friend-feeds`，其中 `Refs/friend-feeds/friends.json` 只包含确认公开的站点。若需手动指定订阅地址，在 `specific_RSS` 下为同名站点设置 `name` 和 `url`。

   ```yaml
   spider_settings:
     json_url: "http://127.0.0.1:8000/friends.json"
     article_count: 5
   link_check:
     status_api_url: ""
     enable_backlink_check: false
   merge_settings:
     enable: false
   email_push:
     enable: false
   rss_subscribe:
     enable: false
   ```

3. 在抓取目录运行 `.venv/bin/python run.py`。每次刷新前移走上一次生成的 `all.json`，避免把旧文件当作新结果。检查日志与新生成的 `all.json`。回到博客根目录，将新快照写入 `Refs/`，审阅后再替换正式文件。

   ```sh
   bun scripts/import-friend-circle.mjs Refs/Friend-Circle-Lite/all.json > Refs/friend-circle.next.json
   ```

   导入时会检查失败站点数、时间和链接，保留作者、标题、文章链接、日期及快照信息。导入失败时保留旧快照，页面继续标明旧快照的实际时间。成功后将候选文件移到 `src/data/friend-circle.json`，用 `bun test scripts`、`bun run build` 和 `python3 scripts/check-pages.py` 检查，再提交并推送到 `main`。

GitHub Pages 只使用版本库里的快照。抓取在独立目录手动执行，发布通过现有 Pages 工作流。
