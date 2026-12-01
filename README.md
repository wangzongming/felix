<div align="center">

# Felix

**From Feishu alert to merge request, automatically.**

Felix watches your Feishu (Lark) alert groups, analyzes incidents with Cursor,
opens GitLab merge requests for code fixes, and reports every step back to the group.
Humans review and merge.

[English](README.md) · [中文](README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D22.13-brightgreen)](package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)](tsconfig.json)

</div>

---

> *Felix is named after **Fix-It Felix** from *Wreck-It Ralph* — the one who fixes what's broken.*

## Table of contents

- [How it works](#how-it-works)
- [Features](#features)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [CLI reference](#cli-reference)
- [Troubleshooting](#troubleshooting)
- [Security](#security)
- [Documentation](#documentation)
- [License](#license)

## How it works

```mermaid
flowchart LR
    A[Feishu group<br/>alert message] -->|felix watch| B[Filter<br/>keywords / dedupe]
    B --> C[Post: investigating<br/>+ task ID]
    C --> D[Cursor analysis<br/>in git worktree of main]
    D --> E[Post: analysis result<br/>root cause · risk · data impact]
    E -->|needs fix| F[Commit & push<br/>fix branch]
    F --> G[GitLab MRs<br/>main + dev]
    G --> H[Post: MR links<br/>human review]
    E -->|no fix needed| I[Post: conclusion]
```

## Features

- **Group-to-project binding** — each Feishu group maps to one project. No routing guesswork.
- **Keyword-driven triggers** — process messages containing `[问题]` (or any keyword) with or without `@`.
- **Isolated analysis** — Cursor runs in a git worktree of `main`, so your working copy is never touched.
- **Structured results** — root cause, risk, whether a fix is needed, data impact, and whether code is being changed.
- **Automatic MRs** — one fix branch, one MR per target branch (`main` and `dev` by default).
- **Idempotent and safe** — every message is processed once; a stale lock file is cleared automatically.
- **AI-friendly setup** — ships with a `felix-config` skill so your AI assistant can install and configure Felix for you.

## Quick start

### Option 1 — Let your AI install it (recommended)

Open this repository (or an empty workspace) in Cursor or another AI coding tool and paste:

<details>
<summary>Show the prompt</summary>

```text
Read https://github.com/wangzongming/felix and install Felix on this machine:
1. Check the prerequisites (Node.js >= 22.13, git, glab, lark-cli) and tell me what is missing.
2. Clone the repository, then run npm install, npm run build and npm link.
3. Follow .cursor/skills/felix-config/SKILL.md to create ~/.felix/config.yaml. Ask me for my project paths and Feishu group names, look up each chatId with lark-cli, and confirm the bot is in each group.
4. Verify with `felix project list` and `felix run --dry-run`.
Do not ask me to paste secrets into the chat. I will run `felix api-key` and the login commands myself.
```

</details>

To let your AI maintain the configuration later:

```bash
mkdir -p ~/.cursor/skills && cp -r .cursor/skills/felix-config ~/.cursor/skills/
```

### Option 2 — Manual install

```bash
git clone https://github.com/wangzongming/felix.git && cd felix
npm install && npm run build && npm link
felix api-key
felix config            # or edit ~/.felix/config.yaml directly
felix project list
felix run --dry-run
felix watch
```

### Prerequisites

| Requirement | Notes |
|---|---|
| Node.js ≥ 22.13 | |
| `git` | |
| `glab` | Authenticated with `glab auth login`. **Do not install via snap** — it cannot read `/root`. |
| `lark-cli` | Logged in. Reads messages as a user; sends messages as the bot. The bot must be in every monitored group. |
| Cursor API key | Saved with `felix api-key`, or provided via `CURSOR_API_KEY`. |

## Configuration

Config lives at `~/.felix/config.yaml` (override with `FELIX_CONFIG`).

<details>
<summary>Full example</summary>

```yaml
feishu:
  as: user                  # identity used to read group messages
  mentionOnly: false        # true: only process messages that @mention the bot
  keywords:                 # process messages containing any keyword; empty = no filter
    - "[问题]"
schedule:
  cron: "*/30 * * * * *"    # 6 fields, first is seconds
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
    chatId: oc_xxx          # Feishu group bound to this project (required)
    localPath: /path/to/my-project
    gitlabPath: group/repo  # optional; inferred from git remote if empty
```

</details>

## CLI reference

| Command | Description |
|---|---|
| `felix config` | Open the config file in your editor |
| `felix api-key` | Save the Cursor API key to `~/.felix/api-key` |
| `felix project add` | Add a project (interactive) |
| `felix project list` | List configured projects |
| `felix project remove <id>` | Remove a project |
| `felix run` | Process pending messages once |
| `felix run --dry-run` | Analyze only: no code changes, no messages sent |
| `felix watch` | Run continuously on the cron schedule |
| `felix status [taskId]` | List recent tasks, or show one task in detail |

Restart `felix watch` after changing the configuration.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `230027 user_unauthorized` | Bot lacks group-message permission, or the user is not authorized or not in the group. Check `lark-cli auth status` and group membership. |
| `另一实例正在运行，跳过` | A task is in progress (normal). If nothing is running, the lock is stale and is cleared automatically. |
| `Permission denied` on worktree | `glab` is the snap build. Install a release binary, or move `git.worktreeRoot` out of `/root`. |
| MR for `dev` fails | The repository has no `dev` branch. Remove it from `git.mrTargets` or create it. |
| `i/o timeout` on `open.feishu.cn` | Local DNS issue. Felix retries on the next cycle. |
| `chatId` is required | A project is missing `chatId` in the config. |

## Security

- The Cursor API key is stored in `~/.felix/api-key` (mode `600`) or read from `CURSOR_API_KEY`. It is never written to the config file or the repository.
- Analysis can read any directory listed in `localPath` and `cursor.extraDirs`, including untracked files. Keep secrets such as private keys out of those directories.
- Fixes are committed only inside a worktree; your working copy is not modified.

## Documentation

- [Technical design (Chinese)](docs/技术实现.md)

## License

[MIT](LICENSE) © [Seeed-Solution](https://github.com/Seeed-Solution)
