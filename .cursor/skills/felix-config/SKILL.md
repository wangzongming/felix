---
name: felix-config
description: 修改 Felix 的配置文件 ~/.felix/config.yaml：添加/删除/修改项目、飞书群 chatId、关键词、检测频率、MR 目标分支、worktree 目录等。当用户要接入新项目、改 felix 配置、查飞书群 chatId 时使用。
---

# Felix 配置

直接编辑 `~/.felix/config.yaml`（`FELIX_CONFIG` 环境变量可覆盖路径），不要让用户执行 `felix project add`。保留已有内容，只改需要改的部分。

## 字段

```yaml
feishu:
  as: user              # 读群消息的身份（user|bot）；发群固定用机器人
  mentionOnly: false    # true 时只处理 @ 的消息
  keywords: ["[问题]"]  # 消息包含任一关键词才处理；空数组不过滤
schedule:
  cron: "*/30 * * * * *"  # 6 位含秒；默认 */5 * * * *
  lookbackMinutes: 10
cursor:
  extraDirs: []           # 分析时额外可读的目录（其他项目、其他环境的代码目录）
git:
  baseBranch: main        # 分析与修复基于该分支
  mrTargets: [main, dev]  # 同一修复分支分别向这些分支提 MR
  worktreeRoot: /data/felix-worktrees  # 不能放在 /root 下（snap 版 glab 无权访问）
projects:
  - id: codecraft         # 唯一
    name: CodeCraft
    chatId: oc_xxx        # 主飞书群；哪个群来的消息就回哪个群
    chatIds:              # 可选：同一项目再监控更多群（勿与其他项目重复）
      - oc_yyy
    localPath: /data/sensecraft-vibe-agent
    gitlabPath: group/repo  # 可空，空则从 git remote 推断
    remote: origin          # 默认 origin，可省略
```

多群规则：每个 `chatId` 全局只能绑一个项目；回复永远回到消息来源群，不会串群。也可直接再加一个 `projects` 条目绑另一个群。

## 添加项目

1. `localPath`：在 `/data` 等目录找到本地仓库。
2. `gitlabPath`：`git -C <localPath> remote get-url origin`。
3. `chatId`：`lark-cli im +chat-search --query <群名关键字> --as user --format json`，取 `chat_id`（oc_ 开头）。
4. 确认机器人在群里：`lark-cli im +chat-list --as bot --format json` 的结果包含该 `chat_id`；不在则提示用户把机器人拉进群。
5. 写入 `projects`，`id` 与已有项目不重复。

## 验证

- `felix project list` 能正常输出即配置合法（缺少 `chatId` 会报错）。
- 修改后需重启正在运行的 `felix watch` 才会生效。
