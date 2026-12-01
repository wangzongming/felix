import type { AppConfig } from "../config/schema.js";
import { sendChatText } from "../adapters/feishu.js";
import type { AnalysisResult } from "../types.js";

export async function notifyText(
  config: AppConfig,
  chatId: string,
  text: string,
  dryRun: boolean,
): Promise<void> {
  if (dryRun) {
    console.log("[dry-run] 跳过发群:\n", text);
    return;
  }
  await sendChatText(config, chatId, text, { markdown: true });
}

export function formatAnalysis(
  projectName: string,
  analysis: AnalysisResult,
): string {
  const impact = analysis.dataImpact;
  return [
    `**[Felix] 排查结果 · ${projectName}**`,
    `1. 摘要: ${analysis.summary}`,
    `2. 风险: ${analysis.risk}`,
    `3. 需要修代码: ${analysis.needFix ? "是" : "否"}`,
    `4. 对数据是否有影响: ${impact.affected ? "是" : "否"}（${impact.detail}）`,
    `5. 是否正在修改代码: ${analysis.needFix ? "是，完成后将自动提交 MR" : "否"}`,
  ].join("\n");
}

/** 排查完成但无需改代码时的最终结果 */
export function formatNoChange(
  projectName: string,
  analysis: AnalysisResult,
  conclusion: string,
): string {
  return [
    `**[Felix] 排查完成 · ${projectName}**`,
    `摘要: ${analysis.summary}`,
    `结论: ${conclusion.trim().slice(0, 1500)}`,
    `代码修改: 无变更，未提交 MR`,
  ].join("\n");
}

export function formatMr(
  projectName: string,
  summary: string,
  mrs: { target: string; url: string }[],
  errors: string[],
): string {
  return [
    `**[Felix] 已开 MR · ${projectName}**`,
    `摘要: ${summary}`,
    ...mrs.map((m) => `MR → ${m.target}: ${m.url}`),
    ...errors.map((e) => `MR 创建失败 ${e}`),
    `请人工审核合并。`,
  ].join("\n");
}
