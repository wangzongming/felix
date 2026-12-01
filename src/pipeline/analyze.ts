import type { AppConfig, ProjectConfig } from "../config/schema.js";
import { extractJson, runCursorPrompt } from "../adapters/cursor.js";
import type { AnalysisResult, IncomingMessage } from "../types.js";

export async function analyzeIssue(
  config: AppConfig,
  project: ProjectConfig,
  worktreePath: string,
  msg: IncomingMessage,
): Promise<AnalysisResult> {
  const prompt = `你是线上问题分析助手。基于当前仓库代码（已是 ${config.git.baseBranch}）分析问题。
【禁止修改任何文件】只读分析。
必须结合代码定位出问题的真实原因，不能只复述告警现象。
可读目录（只读参考）：
- ${project.localPath}：本地工作目录，包含未纳入 git 的文件（如 ai_imgs/、服务信息等），需要环境/部署信息时从这里读取。代码结论以 ${config.git.baseBranch} 为准。
${config.cursor.extraDirs.map((d) => `- ${d}`).join("\n")}
如需关联分析其他项目或环境，请到上述目录中查找。

只输出 JSON：
{
  "summary": "摘要：必须包含已排查出的问题原因（哪里出错、为什么出错），而不是只描述问题现象",
  "rootCause": "根因（代码位置与触发条件）",
  "needFix": true或false,
  "risk": "low|medium|high",
  "dataImpact": { "affected": true或false, "detail": "对数据（脏数据/丢失/不一致等）的影响说明，无影响写明原因" },
  "plan": ["修复步骤1", "步骤2"]
}

项目: ${project.name} (${project.id})

群消息:
${msg.text}
`;

  const text = await runCursorPrompt(config, worktreePath, prompt, [
    project.localPath,
    ...config.cursor.extraDirs,
  ]);
  const result = extractJson<AnalysisResult>(text);
  if (!Array.isArray(result.plan)) result.plan = [];
  // 模型漏填时兜底
  if (!result.dataImpact) {
    result.dataImpact = { affected: false, detail: "未说明" };
  }
  return result;
}
