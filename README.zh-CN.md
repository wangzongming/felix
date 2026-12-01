# Felix

[English](README.md) | [中文](README.zh-CN.md)

Felix 处理线上问题：读取飞书群中的告警消息，用 Cursor 分析，需要修代码时在 GitLab 创建 MR，并把每一步结果回复到群里。最终由人工审核和合并。

命名来自动画片《无敌破坏王》里的 **Fix-It Felix（修理工菲利克斯）**，专门修坏掉的东西。CLI 命令为 `felix`。

## 工作流程

1. `felix watch` 按 cron 周期（默认每 30 秒）轮询每个项目绑定的飞书群。
2. 按 `keywords` 和 `mentionOnly` 过滤消息，每条消息只处理一次。
3. 群与项目一一绑定，无需路由。
4. Felix 先回复「正在排查问题」并附任务 ID，然后在 `git.baseBranch`（默认 `main`）的 worktree 中运行 Cursor 分析。
5. 分析结果回群：摘要（含根因）、风险、是否需要修代码、对数据的影响、是否正在修改代码。
6. 需要修代码时，Felix 在新分支上提交修改并推送，然后为 `git.mrTargets`（默认 `main` 和 `dev`）中的每个分支各创建一个 MR，MR 地址回群。
7. 分析认为不需要改代码时，回群结论，不创建 MR。

## 环境要求

- Node.js ≥ 22.13
- `git`
- `glab`，已通过 `glab auth login` 登录。不要用 snap 安装，snap 沙箱无法访问 `/root`。
- `lark-cli`，已登录。机器人需要在每个监控的群中。读取消息使用用户身份，发送消息使用机器人身份。
- Cursor API Key

## 使用 AI 安装（推荐）

在 Cursor 等 AI 编程工具中打开本仓库（或一个空目录），粘贴下面的提示词。AI 会读取仓库、安装 Felix，并按仓库内置的 `felix-config` 技能（`.cursor/skills/felix-config/SKILL.md`）生成配置。

```text
请阅读 https://github.com/wangzongming/felix ，并在这台机器上安装 Felix：
1. 检查依赖（Node.js >= 22.13、git、glab、lark-cli），告诉我缺少哪些。
2. clone 仓库，然后执行 npm install、npm run build、npm link。
3. 按 .cursor/skills/felix-config/SKILL.md 生成 ~/.felix/config.yaml：向我询问项目本地路径和飞书群名，用 lark-cli 查出每个群的 chatId，并确认机器人已在群里。
4. 用 `felix project list` 和 `felix run --dry-run` 验证。
不要让我把密钥粘贴到对话里，`felix api-key` 和各类登录命令由我自己执行。
```

之后如果想让 AI 帮你维护配置，把该技能复制到个人 skills 目录：

```bash
mkdir -p ~/.cursor/skills
cp -r .cursor/skills/felix-config ~/.cursor/skills/
```

然后直接对 AI 说，例如：「用 felix-config 添加项目 `/path/to/repo`，群名是 `<群名>`。」

## 手动安装

从源码安装：

```bash
npm install
npm run build
npm link
```

或安装打包好的版本：

```bash
npm install -g ./felix-<version>.tgz
```

开发时可直接运行：`npx tsx src/index.ts <command>`。

## 命令

```bash
felix config                 # 打开配置文件（$VISUAL / $EDITOR / cursor）
felix api-key                # 保存 Cursor API Key 到 ~/.felix/api-key
felix project add            # 添加项目（交互式）
felix project list           # 列出项目
felix project remove <id>    # 删除项目
felix run                    # 处理一次
felix run --dry-run          # 只分析：不改代码，不发群
felix watch                  # 按 cron 常驻运行
felix status [taskId]        # 查看任务列表，或某个任务的详情
```

修改配置后需要重启 `felix watch`。

## 配置

配置文件为 `~/.felix/config.yaml`，可通过 `FELIX_CONFIG` 指定其他路径。

```yaml
feishu:
  as: user                  # 读取群消息使用的身份
  mentionOnly: false        # true：只处理 @ 机器人的消息
  keywords:                 # 消息包含任一关键词才处理；为空则不过滤
    - "[问题]"
schedule:
  cron: "*/30 * * * * *"    # 6 位，第一位为秒
  lookbackMinutes: 10       # 只处理最近 N 分钟内的消息
cursor:
  model: composer-2.5
  extraDirs: []             # 额外可读的目录，例如其他项目
git:
  baseBranch: main
  mrTargets:
    - main
    - dev
  worktreeRoot: ~/.felix/worktrees   # 若 glab 为 snap 版，不能放在 /root 下
gitlab:
  host: https://gitlab.example.com
projects:
  - id: my-project          # 唯一
    name: My Project
    chatId: oc_xxx          # 该项目绑定的飞书群，必填
    localPath: /path/to/my-project
    gitlabPath: group/repo  # 可选；为空时从 git remote 推断
```

密钥不保存在配置文件中：Cursor API Key 保存在 `~/.felix/api-key`（权限 600），或通过环境变量 `CURSOR_API_KEY` 提供。

## 常见问题

| 现象 | 原因与处理 |
|---|---|
| `230027 user_unauthorized` | 机器人没有群消息权限，或当前用户未授权、不在群内。检查 `lark-cli auth status` 和群成员。 |
| `另一实例正在运行，跳过` | 有任务正在处理，属正常现象。若没有任务在运行，说明锁文件残留，新版本会自动清理。 |
| worktree 出现 `Permission denied` | `glab` 是 snap 版。改用发布版二进制安装，或把 `git.worktreeRoot` 移出 `/root`。 |
| `dev` 分支的 MR 创建失败 | 仓库没有 `dev` 分支。从 `git.mrTargets` 中去掉 `dev`，或创建该分支。 |
| 解析 `open.feishu.cn` 超时 | 本机 DNS 问题。Felix 会在下一个周期自动重试。 |
| 提示 `chatId` 必填 | 配置中某个项目缺少 `chatId`。 |

## 文档

- [技术实现](docs/技术实现.md)
