import type { AppConfig, ProjectConfig } from "../config/schema.js";
import { projectChatIds } from "../config/project-chats.js";
import { listChatMessages } from "../adapters/feishu.js";
import { isProcessed } from "../store/db.js";
import type { IncomingMessage } from "../types.js";

export function filterMessage(
  config: AppConfig,
  msg: IncomingMessage,
): boolean {
  if (isProcessed(msg.messageId)) return false;
  // 排除 Felix 自己发出的消息（告警机器人等 app 消息需要保留）
  if (msg.text.includes("[Felix]")) return false;
  if (config.feishu.botOpenId && msg.senderId === config.feishu.botOpenId) {
    return false;
  }
  if (config.feishu.mentionOnly) {
    const bot = config.feishu.botOpenId;
    const mentioned =
      (bot && (msg.mentions.includes(bot) || msg.text.includes(bot))) ||
      msg.text.includes("@_user") ||
      /@\S+/.test(msg.text);
    // 未配置 botOpenId 时：有 @ 即视为候选；配置了则精确匹配
    if (bot) {
      if (!msg.mentions.includes(bot) && !msg.text.includes(bot)) return false;
    } else if (!mentioned) {
      return false;
    }
  }
  if (config.feishu.keywords.length > 0) {
    const hit = config.feishu.keywords.some((k) => msg.text.includes(k));
    if (!hit) return false;
  }
  return true;
}

export async function ingestMessages(
  config: AppConfig,
  project: ProjectConfig,
): Promise<IncomingMessage[]> {
  const end = new Date();
  const start = new Date(
    end.getTime() - config.schedule.lookbackMinutes * 60 * 1000,
  );
  const out: IncomingMessage[] = [];
  for (const chatId of projectChatIds(project)) {
    const all = await listChatMessages(config, chatId, start, end);
    out.push(...all.filter((m) => filterMessage(config, m)));
  }
  // 按时间排序，跨群也不打乱先后
  out.sort((a, b) => a.createTime - b.createTime);
  return out;
}
