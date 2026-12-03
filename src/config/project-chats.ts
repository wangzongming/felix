import type { ProjectConfig } from "./schema.js";

/** 项目绑定的全部飞书群（chatId + chatIds 去重，顺序稳定） */
export function projectChatIds(project: ProjectConfig): string[] {
  const ids: string[] = [];
  if (project.chatId) ids.push(project.chatId);
  for (const id of project.chatIds ?? []) {
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

/** 校验全局 chatId 不重复（避免同一群被两个项目拉、回串） */
export function assertUniqueChatIds(
  projects: ProjectConfig[],
): void {
  const seen = new Map<string, string>();
  for (const p of projects) {
    for (const chatId of projectChatIds(p)) {
      const prev = seen.get(chatId);
      if (prev && prev !== p.id) {
        throw new Error(
          `飞书群 chatId 重复绑定: ${chatId} → 项目 ${prev} 与 ${p.id}`,
        );
      }
      seen.set(chatId, p.id);
    }
  }
  for (const p of projects) {
    if (projectChatIds(p).length === 0) {
      throw new Error(`项目 ${p.id} 未配置 chatId / chatIds`);
    }
  }
}
