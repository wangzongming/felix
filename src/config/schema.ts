import { z } from "zod";

export const ProjectSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  /** 主飞书群；可与 chatIds 并存 */
  chatId: z.string().default(""),
  /** 额外监控的飞书群；哪个群来的消息就回哪个群 */
  chatIds: z.array(z.string().min(1)).default([]),
  localPath: z.string().min(1),
  remote: z.string().default("origin"),
  gitlabPath: z.string().optional().default(""),
}).superRefine((p, ctx) => {
  if (!p.chatId && p.chatIds.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "chatId 或 chatIds 至少填一个",
      path: ["chatId"],
    });
  }
});

export const ConfigSchema = z.object({
  feishu: z.object({
    mentionOnly: z.boolean().default(true),
    keywords: z.array(z.string()).default([]),
    botOpenId: z.string().default(""),
    as: z.enum(["bot", "user"]).default("bot"),
  }),
  cursor: z.object({
    apiKeyEnv: z.string().default("CURSOR_API_KEY"),
    model: z.string().default("composer-2.5"),
    // 分析时额外可读的目录（如其他项目、未纳入 git 的文件所在目录）
    extraDirs: z.array(z.string()).default([]),
  }),
  schedule: z.object({
    cron: z.string().default("*/5 * * * *"),
    lookbackMinutes: z.number().int().positive().default(10),
  }),
  git: z.object({
    baseBranch: z.string().default("main"),
    // MR 目标分支（同一修复分支同时提交到这些分支）
    mrTargets: z.array(z.string()).default(["main", "dev"]),
    branchPrefix: z.string().default("fix/felix"),
    worktreeRoot: z.string().default("~/.felix/worktrees"),
  }),
  gitlab: z.object({
    host: z.string().default("https://gitlab.com"),
  }),
  projects: z.array(ProjectSchema).default([]),
});

export type AppConfig = z.infer<typeof ConfigSchema>;
export type ProjectConfig = z.infer<typeof ProjectSchema>;

export const DEFAULT_CONFIG: AppConfig = {
  feishu: {
    mentionOnly: true,
    keywords: [],
    botOpenId: "",
    as: "bot",
  },
  cursor: {
    apiKeyEnv: "CURSOR_API_KEY",
    model: "composer-2.5",
    extraDirs: [],
  },
  schedule: {
    cron: "*/5 * * * *",
    lookbackMinutes: 10,
  },
  git: {
    baseBranch: "main",
    mrTargets: ["main", "dev"],
    branchPrefix: "fix/felix",
    worktreeRoot: "~/.felix/worktrees",
  },
  gitlab: {
    host: "https://gitlab.com",
  },
  projects: [],
};
