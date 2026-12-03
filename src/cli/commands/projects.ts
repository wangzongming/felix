import * as p from "@clack/prompts";
import { loadConfig, saveConfig } from "../../config/load.js";
import { projectChatIds } from "../../config/project-chats.js";
import type { ProjectConfig } from "../../config/schema.js";

export async function projectAddCommand(): Promise<void> {
  p.intro("添加项目");
  const config = loadConfig();

  const id = await p.text({
    message: "项目 id（路由用）",
    validate: (v) => (!v ? "必填" : undefined),
  });
  if (p.isCancel(id)) return p.cancel("已取消");

  if (config.projects.some((x) => x.id === id)) {
    p.log.error(`项目 id 已存在: ${id}`);
    return;
  }

  const name = await p.text({
    message: "显示名",
    validate: (v) => (!v ? "必填" : undefined),
  });
  if (p.isCancel(name)) return p.cancel("已取消");

  const localPath = await p.text({
    message: "本地仓库路径",
    validate: (v) => (!v ? "必填" : undefined),
  });
  if (p.isCancel(localPath)) return p.cancel("已取消");

  const gitlabPath = await p.text({
    message: "GitLab 路径 group/repo（可空）",
    initialValue: "",
  });
  if (p.isCancel(gitlabPath)) return p.cancel("已取消");

  const chatId = await p.text({
    message: "飞书群 chatId（oc_ 开头）",
    validate: (v) => (!v ? "必填" : undefined),
  });
  if (p.isCancel(chatId)) return p.cancel("已取消");

  const project: ProjectConfig = {
    id: String(id),
    name: String(name),
    chatId: String(chatId),
    chatIds: [String(chatId)],
    localPath: String(localPath),
    remote: "origin",
    gitlabPath: String(gitlabPath ?? ""),
  };

  config.projects.push(project);
  saveConfig(config);
  p.outro(`已添加项目 ${project.id}`);
}

export function projectListCommand(): void {
  const config = loadConfig();
  if (config.projects.length === 0) {
    console.log("(无项目)");
    return;
  }
  for (const proj of config.projects) {
    const chats = projectChatIds(proj).join(",");
    console.log(
      `${proj.id}\t${proj.name}\t${chats}\t${proj.localPath}\t${proj.gitlabPath || "-"}`,
    );
  }
}

export async function projectRemoveCommand(id: string): Promise<void> {
  const config = loadConfig();
  const before = config.projects.length;
  config.projects = config.projects.filter((p) => p.id !== id);
  if (config.projects.length === before) {
    console.error(`未找到项目: ${id}`);
    process.exitCode = 1;
    return;
  }
  saveConfig(config);
  console.log(`已删除 ${id}`);
}
