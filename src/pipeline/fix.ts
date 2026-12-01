import type { AppConfig, ProjectConfig } from "../config/schema.js";
import { runCursorPrompt } from "../adapters/cursor.js";
import {
  checkoutNewBranch,
  commitAll,
  hasChanges,
  inferGitlabPath,
  pushBranch,
} from "../adapters/git.js";
import { createMergeRequest } from "../adapters/gitlab.js";
import type { AnalysisResult, IncomingMessage } from "../types.js";

export interface MrInfo {
  target: string;
  url: string;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "fix";
}

export async function fixAndCreateMr(opts: {
  config: AppConfig;
  project: ProjectConfig;
  worktreePath: string;
  taskId: string;
  msg: IncomingMessage;
  analysis: AnalysisResult;
}): Promise<{
  mrs: MrInfo[];
  errors: string[];
  branch: string;
  output: string;
}> {
  const { config, project, worktreePath, taskId, msg, analysis } = opts;
  const shortId = taskId.slice(0, 8);
  const branch = `${config.git.branchPrefix}/${shortId}-${slugify(analysis.summary)}`;

  await checkoutNewBranch(worktreePath, branch);

  const prompt = `你是线上问题修复助手。请按分析结论修改代码。
【禁止】执行 git push、glab、gh、删除无关文件。
改完后停止，由外部流程提交。

项目: ${project.name}
分析:
${JSON.stringify(analysis, null, 2)}

原始群消息:
${msg.text}
`;

  const output = await runCursorPrompt(config, worktreePath, prompt);

  // 无代码变更（如修复已在主干）：不创建 MR，返回 AI 结论
  if (!(await hasChanges(worktreePath))) {
    return { mrs: [], errors: [], branch, output };
  }

  const commitMsg = `fix: ${analysis.summary}\n\nTriggered by Felix task ${taskId}`;
  await commitAll(worktreePath, commitMsg);
  await pushBranch(worktreePath, project.remote, branch);

  const gitlabPath =
    project.gitlabPath ||
    (await inferGitlabPath(project.localPath, project.remote)) ||
    undefined;

  const description = [
    `## 摘要`,
    analysis.summary,
    ``,
    `## 根因`,
    analysis.rootCause,
    ``,
    `## 风险`,
    analysis.risk,
    ``,
    `## 计划`,
    ...analysis.plan.map((p, i) => `${i + 1}. ${p}`),
    ``,
    `## 来源消息`,
    msg.text.slice(0, 2000),
    ``,
    `task: ${taskId}`,
  ].join("\n");

  // 同一修复分支（基于 baseBranch）分别向所有目标分支（如 main、dev）提 MR
  const mrs: MrInfo[] = [];
  const errors: string[] = [];
  for (const target of config.git.mrTargets) {
    try {
      const url = await createMergeRequest({
        config,
        cwd: worktreePath,
        gitlabPath,
        targetBranch: target,
        title: `[felix] ${analysis.summary} (→ ${target})`,
        description,
      });
      mrs.push({ target, url });
    } catch (err) {
      errors.push(`${target}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  if (mrs.length === 0) {
    throw new Error(`创建 MR 失败: ${errors.join("; ")}`);
  }

  return { mrs, errors, branch, output };
}
