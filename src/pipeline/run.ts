import crypto from "node:crypto";
import path from "node:path";
import type { AppConfig } from "../config/schema.js";
import {
  addWorktree,
  fetchBranch,
  removeWorktree,
} from "../adapters/git.js";
import {
  createTask,
  markProcessed,
  updateTask,
} from "../store/db.js";
import { analyzeIssue } from "./analyze.js";
import { fixAndCreateMr } from "./fix.js";
import { ingestMessages } from "./ingest.js";
import { acquireLock, releaseLock } from "./lock.js";
import {
  formatAnalysis,
  formatMr,
  formatNoChange,
  notifyText,
} from "./notify.js";

export interface RunOptions {
  dryRun?: boolean;
}

export async function runOnce(
  config: AppConfig,
  opts: RunOptions = {},
): Promise<void> {
  if (!acquireLock()) {
    console.log("另一实例正在运行，跳过");
    return;
  }

  try {
    // 每个项目对应一个飞书群，群即项目，无需路由
    for (const project of config.projects) {
      const messages = await ingestMessages(config, project);
      console.log(`[${project.id}] 待处理消息: ${messages.length}`);

      for (const msg of messages) {
        const taskId = crypto.randomUUID();
        createTask(taskId, msg.messageId);
        console.log(`\n处理 ${msg.messageId} → task ${taskId}`);

        try {
          updateTask(taskId, {
            project_id: project.id,
            status: "routed",
          });

          // 只回消息来源群，不串群
          const replyChatId = msg.chatId;
          await notifyText(
            config,
            replyChatId,
            `**[Felix] 正在排查问题**\ntask: ${taskId}`,
            !!opts.dryRun,
          );

          const worktreePath = path.join(
            config.git.worktreeRoot,
            taskId,
          );

          try {
            updateTask(taskId, { status: "analyzing" });
            await fetchBranch(
              project.localPath,
              project.remote,
              config.git.baseBranch,
            );
            await addWorktree(
              project.localPath,
              worktreePath,
              project.remote,
              config.git.baseBranch,
            );

            const analysis = await analyzeIssue(
              config,
              project,
              worktreePath,
              msg,
            );
            updateTask(taskId, {
              status: "analyzed",
              analysis_json: JSON.stringify(analysis),
            });

            // 分析完成立即发群（含是否正在修改代码）
            await notifyText(
              config,
              replyChatId,
              formatAnalysis(project.name, analysis),
              !!opts.dryRun,
            );

            if (!analysis.needFix) {
              markProcessed(msg.messageId);
              continue;
            }

            if (opts.dryRun) {
              console.log("[dry-run] 跳过修代码 / MR");
              markProcessed(msg.messageId);
              continue;
            }

            updateTask(taskId, { status: "fixing" });
            const { mrs, errors, output } = await fixAndCreateMr({
              config,
              project,
              worktreePath,
              taskId,
              msg,
              analysis,
            });

            // 无代码变更：不开 MR，直接把排查结论发群
            if (mrs.length === 0) {
              updateTask(taskId, { status: "analyzed" });
              await notifyText(
                config,
                replyChatId,
                formatNoChange(project.name, analysis, output),
                false,
              );
              markProcessed(msg.messageId);
              continue;
            }
            updateTask(taskId, {
              status: "awaiting_review",
              mr_url: mrs.map((m) => m.url).join(","),
            });
            await notifyText(
              config,
              replyChatId,
              formatMr(project.name, analysis.summary, mrs, errors),
              false,
            );
            markProcessed(msg.messageId);
          } finally {
            await removeWorktree(project.localPath, worktreePath).catch(
              () => undefined,
            );
          }
        } catch (err) {
          const error = err instanceof Error ? err.message : String(err);
          console.error(`task ${taskId} 失败:`, error);
          updateTask(taskId, { status: "failed", error });
          await notifyText(
            config,
            msg.chatId,
            `**[Felix] 处理失败**\ntask: ${taskId}\n${error}`,
            !!opts.dryRun,
          ).catch((notifyErr) =>
            console.error("发群失败:", notifyErr instanceof Error ? notifyErr.message : notifyErr),
          );
          markProcessed(msg.messageId);
        }
      }
    }
  } finally {
    releaseLock();
  }
}
