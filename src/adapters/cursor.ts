import { Agent, CursorAgentError } from "@cursor/sdk";
import { resolveApiKey } from "../config/api-key.js";
import type { AppConfig } from "../config/schema.js";

export async function runCursorPrompt(
  config: AppConfig,
  cwd: string,
  prompt: string,
  dirs: string[] = [],
): Promise<string> {
  const apiKey = resolveApiKey(config.cursor.apiKeyEnv);
  if (!apiKey) {
    throw new Error(
      `缺少 API Key：请执行 felix api-key，或设置环境变量 ${config.cursor.apiKeyEnv}`,
    );
  }

  try {
    await using agent = await Agent.create({
      apiKey,
      model: { id: config.cursor.model },
      local: { cwd, dirs, settingSources: ["project"] },
    });
    const run = await agent.send(prompt);
    const result = await run.wait();
    if (result.status !== "finished") {
      throw new Error(`Cursor run 失败: status=${result.status} id=${result.id}`);
    }
    const output = String(result.result ?? "");
    // AI 原始输出直接打印到终端
    console.log(output);
    return output;
  } catch (err) {
    if (err instanceof CursorAgentError) {
      throw new Error(`Cursor 启动失败: ${err.message}`);
    }
    throw err;
  }
}

/** 从模型输出中提取 JSON 对象 */
export function extractJson<T>(text: string): T {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced?.[1]?.trim() ?? text.trim();
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start < 0 || end < 0) {
    throw new Error(`无法解析 JSON: ${text.slice(0, 200)}`);
  }
  return JSON.parse(candidate.slice(start, end + 1)) as T;
}
