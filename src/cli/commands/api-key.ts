import * as p from "@clack/prompts";
import { writeApiKey } from "../../config/api-key.js";
import { apiKeyPath } from "../../config/paths.js";

export async function apiKeyCommand(): Promise<void> {
  const key = await p.password({
    message: "Cursor API Key",
    validate: (v) => (!v?.trim() ? "必填" : undefined),
  });
  if (p.isCancel(key)) {
    p.cancel("已取消");
    return;
  }
  writeApiKey(String(key));
  p.outro(`已写入 ${apiKeyPath()}`);
}
