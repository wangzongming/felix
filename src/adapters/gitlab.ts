import { execa } from "execa";
import type { AppConfig } from "../config/schema.js";

export async function createMergeRequest(opts: {
  config: AppConfig;
  cwd: string;
  gitlabPath?: string;
  targetBranch: string;
  title: string;
  description: string;
}): Promise<string> {
  const args = [
    "mr",
    "create",
    "--target-branch",
    opts.targetBranch,
    "--title",
    opts.title,
    "--description",
    opts.description,
    "--yes",
  ];
  if (opts.gitlabPath) {
    args.push("--repo", opts.gitlabPath);
  }

  const { stdout } = await execa("glab", args, {
    cwd: opts.cwd,
    env: {
      ...process.env,
      // 自建实例依赖用户已 glab auth；host 仅作文档性配置
      GITLAB_HOST: opts.config.gitlab.host.replace(/^https?:\/\//, ""),
    },
  });

  const urlMatch = stdout.match(/https?:\/\/\S+/);
  if (urlMatch) return urlMatch[0];
  return stdout.trim() || "MR created (url not found in glab output)";
}
