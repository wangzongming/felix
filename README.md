# Felix

[English](README.md) | [中文](README.zh-CN.md)

Felix handles production issues end to end: it reads alert messages from Feishu (Lark) groups, analyzes them with Cursor, opens GitLab merge requests when a code fix is needed, and reports every step back to the group. A human always reviews and merges.

Felix is named after **Fix-It Felix** from *Wreck-It Ralph*: the one who fixes what is broken. The CLI command is `felix`.

## How it works

1. `felix watch` polls each configured project's Feishu group on a cron schedule (every 30 seconds by default).
2. Messages are filtered by `keywords` and `mentionOnly`, and each message is processed only once.
3. The group is bound to a project, so no routing is needed.
4. Felix posts `正在排查问题` with a task ID, then runs Cursor analysis in a git worktree of `git.baseBranch` (default `main`).
5. The analysis result is posted to the group: summary with root cause, risk, whether a fix is needed, data impact, and whether code is being changed.
6. If a fix is needed, Felix commits the change on a new branch, pushes it, and opens one merge request per target in `git.mrTargets` (default `main` and `dev`). The MR links are posted to the group.
7. If the analysis finds no code change is needed, Felix posts the conclusion and does not open an MR.

## Requirements

- Node.js ≥ 22.13
- `git`
- `glab`, authenticated with `glab auth login`. Do not install it with snap: snap confinement cannot access `/root`.
- `lark-cli`, logged in. The bot must be a member of every monitored group. Reading messages uses the user identity; sending uses the bot identity.
- A Cursor API key

## Install with AI (recommended)

Open this repository, or an empty workspace, in an AI coding tool such as Cursor, and paste the prompt below. The AI reads the repository, installs Felix, and writes your configuration using the bundled `felix-config` skill (`.cursor/skills/felix-config/SKILL.md`).

```text
Read https://github.com/wangzongming/felix and install Felix on this machine:
1. Check the prerequisites (Node.js >= 22.13, git, glab, lark-cli) and tell me what is missing.
2. Clone the repository, then run npm install, npm run build and npm link.
3. Follow .cursor/skills/felix-config/SKILL.md to create ~/.felix/config.yaml. Ask me for my project paths and Feishu group names, look up each chatId with lark-cli, and confirm the bot is in each group.
4. Verify with `felix project list` and `felix run --dry-run`.
Do not ask me to paste secrets into the chat. I will run `felix api-key` and the login commands myself.
```

To let your AI manage the configuration later, copy the skill into your personal skills directory:

```bash
mkdir -p ~/.cursor/skills
cp -r .cursor/skills/felix-config ~/.cursor/skills/
```

Then ask it, for example: "Use felix-config to add the project `/path/to/repo` with the group named `<group name>`."

## Install manually

From a source checkout:

```bash
npm install
npm run build
npm link
```

Or install a packaged build:

```bash
npm install -g ./felix-<version>.tgz
```

For development, run without building: `npx tsx src/index.ts <command>`.

## Commands

```bash
felix config                 # Open the config file ($VISUAL / $EDITOR / cursor)
felix api-key                # Save the Cursor API key to ~/.felix/api-key
felix project add            # Add a project (interactive)
felix project list           # List projects
felix project remove <id>    # Remove a project
felix run                    # Process messages once
felix run --dry-run          # Analyze only: no code changes, no messages sent
felix watch                  # Run continuously on the cron schedule
felix status [taskId]        # Show tasks, or one task in detail
```

Restart `felix watch` after changing the config.

## Configuration

The config file is `~/.felix/config.yaml`. Set `FELIX_CONFIG` to use another path.

```yaml
feishu:
  as: user                  # identity used to read group messages
  mentionOnly: false        # true: only process messages that @mention the bot
  keywords:                 # process messages containing any keyword; empty = no filter
    - "[问题]"
schedule:
  cron: "*/30 * * * * *"    # 6 fields, the first is seconds
  lookbackMinutes: 10       # only consider messages from the last N minutes
cursor:
  model: composer-2.5
  extraDirs: []             # extra readable directories, e.g. other projects
git:
  baseBranch: main
  mrTargets:
    - main
    - dev
  worktreeRoot: ~/.felix/worktrees   # must not be under /root when glab is a snap
gitlab:
  host: https://gitlab.example.com
projects:
  - id: my-project          # unique
    name: My Project
    chatId: oc_xxx          # the Feishu group for this project; required
    localPath: /path/to/my-project
    gitlabPath: group/repo  # optional; inferred from the git remote if empty
```

Secrets are not stored in the config file: the Cursor API key lives in `~/.felix/api-key` (mode 600) or in the `CURSOR_API_KEY` environment variable.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `230027 user_unauthorized` | The bot lacks group message permissions, or the user is not authorized or not in the group. Check `lark-cli auth status` and group membership. |
| `另一实例正在运行，跳过` (another instance is running) | A task is still running, which is normal. If nothing is running, the lock is stale and is cleared automatically. |
| `Permission denied` on the worktree | `glab` is the snap build. Install it from a release binary, or move `git.worktreeRoot` out of `/root`. |
| MR for `dev` fails | The repository has no `dev` branch. Remove `dev` from `git.mrTargets` or create the branch. |
| `i/o timeout` resolving `open.feishu.cn` | Local DNS problem. Felix retries on the next cycle. |
| `chatId` is required | A project in the config has no `chatId`. |

## Documentation

- [Technical design (Chinese)](docs/技术实现.md)
