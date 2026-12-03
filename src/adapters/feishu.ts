import { execa } from "execa";
import type { AppConfig } from "../config/schema.js";
import type { IncomingMessage } from "../types.js";

async function lark(
  args: string[],
  as: "bot" | "user",
): Promise<unknown> {
  const { stdout } = await execa("lark-cli", [...args, "--as", as, "--format", "json"], {
    reject: true,
  });
  return JSON.parse(stdout);
}

function extractText(content: unknown): string {
  if (typeof content === "string") {
    try {
      const parsed = JSON.parse(content) as Record<string, unknown>;
      if (typeof parsed.text === "string") return parsed.text;
      if (typeof parsed.content === "string") return parsed.content;
      // post / markdown
      return JSON.stringify(parsed);
    } catch {
      return content;
    }
  }
  if (content && typeof content === "object") {
    const c = content as Record<string, unknown>;
    if (typeof c.text === "string") return c.text;
  }
  return String(content ?? "");
}

function extractMentions(raw: Record<string, unknown>): string[] {
  const mentions: string[] = [];
  const mentionsField = raw.mentions;
  if (Array.isArray(mentionsField)) {
    for (const m of mentionsField) {
      if (m && typeof m === "object" && "id" in m) {
        mentions.push(String((m as { id: string }).id));
      }
    }
  }
  const text = extractText(raw.content ?? raw.body);
  const atMatches = text.matchAll(/@_user_(\d+)/g);
  for (const m of atMatches) mentions.push(m[0]);
  return mentions;
}

export async function listChatMessages(
  config: AppConfig,
  chatId: string,
  start: Date,
  end: Date,
): Promise<IncomingMessage[]> {
  const data = (await lark(
    [
      "im",
      "+chat-messages-list",
      "--chat-id",
      chatId,
      "--start",
      start.toISOString(),
      "--end",
      end.toISOString(),
      "--order",
      "asc",
      "--page-size",
      "50",
    ],
    config.feishu.as,
  )) as Record<string, unknown>;

  const messages =
    (data.messages as unknown[]) ??
    (data.data as { items?: unknown[]; messages?: unknown[] })?.items ??
    (data.data as { messages?: unknown[] })?.messages ??
    (data.items as unknown[]) ??
    [];

  return (messages as Record<string, unknown>[]).map((m) => {
    const sender = (m.sender ?? {}) as Record<string, unknown>;
    const body = (m.body ?? {}) as Record<string, unknown>;
    const content = body.content ?? m.content;
    const senderId = String(sender.id ?? sender.open_id ?? "");
    const senderType = String(sender.sender_type ?? sender.type ?? "user");
    return {
      messageId: String(m.message_id ?? m.messageId),
      chatId,
      senderId,
      senderName: String(sender.name ?? senderId),
      text: extractText(content),
      createTime: Number(m.create_time ?? m.createTime ?? Date.now()),
      mentions: extractMentions({ ...m, content }),
      isBot: senderType === "app" || senderType === "bot",
    };
  });
}

export async function sendChatText(
  config: AppConfig,
  chatId: string,
  text: string,
  opts?: { markdown?: boolean },
): Promise<void> {
  const args = [
    "im",
    "+messages-send",
    "--chat-id",
    chatId,
  ];
  if (opts?.markdown) {
    args.push("--markdown", text);
  } else {
    args.push("--text", text);
  }
  // 群消息统一以机器人身份发送（读取仍用 feishu.as）
  await lark(args, "bot");
}
