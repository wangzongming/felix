# Felix 渠道发帖草稿（全部链回 GitHub）

统一链接：https://github.com/wangzongming/felix  
禁止复制粘贴同一篇到所有渠道；按渠道改角度。

## Reddit — r/devops / r/selfhosted / r/programming（择一先发）

**Title:** Feishu/Lark alert → local Cursor SDK fix → GitLab MR (human review only)

Body:

I built an open-source CLI called Felix. When an alert hits a Feishu/Lark group, it watches the chat, analyzes/fixes code in a local git worktree via Cursor SDK on your machine, then opens GitLab MRs and reports back — you only review and merge. Source stays local.

Repo: https://github.com/wangzongming/felix

Curious if others are doing alert→MR loops differently (PagerDuty/Slack bots, etc.). Feedback welcome.

## Dev.to

**Title:** Fix-It Felix for Feishu: alerts become GitLab MRs without uploading your repo

Cover the pipeline: watch → keyword → Cursor local analyze → MR → Feishu reply. Embed the dashboard GIF from the README. End with star CTA + repo link.

## X / Twitter thread（英文短帖）

1/ Feishu alert lands → spider goes green/yellow/red on a live ops board.
2/ Cursor SDK reads a local worktree; no bulk upload of source to a third-party ops box.
3/ Opens GitLab MRs; you review. https://github.com/wangzongming/felix — star if useful.

## 中文 · 掘金 / 即刻

标题：飞书告警进群，本地 Cursor 排查并开 GitLab MR——Felix 开源了

正文要点：本地 worktree、不回传整仓、MR 人工审、大屏巡查蛛、AI 可按 skill 安装。结尾贴仓库链接并求 star。
