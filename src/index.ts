#!/usr/bin/env node
import { Command } from "commander";
import { apiKeyCommand } from "./cli/commands/api-key.js";
import { configCommand } from "./cli/commands/config.js";
import {
  projectAddCommand,
  projectListCommand,
  projectRemoveCommand,
} from "./cli/commands/projects.js";
import { runCommand } from "./cli/commands/run.js";
import { dashboardCommand } from "./cli/commands/dashboard.js";
import { statusCommand } from "./cli/commands/status.js";
import { watchCommand } from "./cli/commands/watch.js";

const program = new Command();

program
  .name("felix")
  .description("线上问题处理：飞书 → Cursor → GitLab MR")
  .version("0.1.0");

program
  .command("config")
  .description("用编辑器打开配置文件")
  .action(async () => {
    await configCommand();
  });

program
  .command("api-key")
  .description("设置 Cursor API Key（写入 ~/.felix/api-key）")
  .action(async () => {
    await apiKeyCommand();
  });

const project = program.command("project").description("项目管理");

project
  .command("add")
  .description("TUI 添加项目")
  .action(async () => {
    await projectAddCommand();
  });

project
  .command("list")
  .description("列出项目")
  .action(() => {
    projectListCommand();
  });

project
  .command("remove")
  .argument("<id>", "项目 id")
  .description("删除项目")
  .action(async (id: string) => {
    await projectRemoveCommand(id);
  });

program
  .command("run")
  .description("拉取并处理一次")
  .option("--dry-run", "不改码不发群（仍打印分析）", false)
  .action(async (opts: { dryRun?: boolean }) => {
    await runCommand(opts);
  });

program
  .command("watch")
  .description("按 cron 常驻")
  .action(async () => {
    await watchCommand();
  });

program
  .command("status")
  .argument("[taskId]", "任务 id")
  .description("查看任务")
  .action((taskId?: string) => {
    statusCommand(taskId);
  });

program
  .command("dashboard")
  .description("作战大屏（接真实任务）")
  .option("-p, --port <port>", "端口", "19876")
  .action(async (opts: { port?: string }) => {
    await dashboardCommand(opts);
  });

program.parseAsync(process.argv).catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
