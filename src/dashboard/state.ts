import fs from "node:fs";
import type { AppConfig } from "../config/schema.js";
import { lockPath } from "../config/paths.js";
import {
  countProcessedMessages,
  countTasks,
  countTasksByStatus,
  listTasks,
  listTasksSince,
} from "../store/db.js";
import type { AnalysisResult, TaskRow, TaskStatus } from "../types.js";

export interface DashboardTask {
  id: string;
  shortId: string;
  messageId: string;
  projectId: string | null;
  projectName: string | null;
  status: TaskStatus;
  summary: string;
  rootCause: string;
  plan: string[];
  needFix: boolean | null;
  risk: "low" | "medium" | "high" | null;
  dataImpactAffected: boolean | null;
  dataImpactDetail: string;
  mrUrl: string | null;
  error: string | null;
  createdAt: string;
  updatedAt: string;
  durationSec: number;
}

export interface DashboardState {
  theme: "felix";
  title: string;
  busy: boolean;
  cron: string;
  lookbackMinutes: number;
  model: string;
  keywords: string[];
  baseBranch: string;
  mrTargets: string[];
  projects: { id: string; name: string; chatId: string; chatIds: string[] }[];
  processedMessages: number;
  stats: Record<TaskStatus | "total", number>;
  today: Record<TaskStatus | "total", number>;
  byRisk: { low: number; medium: number; high: number; unknown: number };
  byNeedFix: { yes: number; no: number; unknown: number };
  byProject: { id: string; name: string; total: number; failed: number }[];
  avgDurationSec: number;
  tasks: DashboardTask[];
  updatedAt: string;
}

const EMPTY_STATS = (): Record<TaskStatus | "total", number> => ({
  total: 0,
  pending: 0,
  routed: 0,
  analyzing: 0,
  analyzed: 0,
  fixing: 0,
  mr_created: 0,
  awaiting_review: 0,
  failed: 0,
});

function parseAnalysis(raw: string | null): AnalysisResult | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AnalysisResult;
  } catch {
    return null;
  }
}

function durationSec(row: TaskRow): number {
  const a = Date.parse(row.created_at);
  const b = Date.parse(row.updated_at);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return 0;
  return Math.round((b - a) / 1000);
}

function toTask(row: TaskRow, config: AppConfig): DashboardTask {
  const analysis = parseAnalysis(row.analysis_json);
  const project = config.projects.find((p) => p.id === row.project_id);
  return {
    id: row.id,
    shortId: row.id.slice(0, 8),
    messageId: row.message_id,
    projectId: row.project_id,
    projectName: project?.name ?? row.project_id,
    status: row.status,
    summary: analysis?.summary ?? "",
    rootCause: analysis?.rootCause ?? "",
    plan: analysis?.plan ?? [],
    needFix: analysis ? analysis.needFix : null,
    risk: analysis?.risk ?? null,
    dataImpactAffected: analysis?.dataImpact?.affected ?? null,
    dataImpactDetail: analysis?.dataImpact?.detail ?? "",
    mrUrl: row.mr_url,
    error: row.error,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    durationSec: durationSec(row),
  };
}

function isBusy(): boolean {
  const p = lockPath();
  if (!fs.existsSync(p)) return false;
  try {
    const pid = Number(fs.readFileSync(p, "utf8").trim());
    if (!pid) return false;
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return (err as NodeJS.ErrnoException).code === "EPERM";
  }
}

function startOfLocalDayIso(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function fillStats(
  rows: { status: string }[],
  totalOverride?: number,
): Record<TaskStatus | "total", number> {
  const stats = EMPTY_STATS();
  for (const row of rows) {
    stats.total += 1;
    const st = row.status as TaskStatus;
    if (st in stats) stats[st] += 1;
  }
  if (totalOverride !== undefined) stats.total = totalOverride;
  return stats;
}

export function getDashboardState(config: AppConfig): DashboardState {
  const byStatus = countTasksByStatus();
  const totalAll = countTasks();
  const stats = EMPTY_STATS();
  stats.total = totalAll;
  for (const [k, v] of Object.entries(byStatus)) {
    if (k in stats) (stats as Record<string, number>)[k] = v;
  }

  const todayRows = listTasksSince(startOfLocalDayIso(), 500);
  const today = fillStats(todayRows);

  const rows = listTasks(100);
  const tasks = rows.map((r) => toTask(r, config));

  const byRisk = { low: 0, medium: 0, high: 0, unknown: 0 };
  const byNeedFix = { yes: 0, no: 0, unknown: 0 };
  let durSum = 0;
  let durN = 0;
  const projectMap = new Map<
    string,
    { id: string; name: string; total: number; failed: number }
  >();

  for (const t of tasks) {
    if (t.risk === "low" || t.risk === "medium" || t.risk === "high") {
      byRisk[t.risk] += 1;
    } else byRisk.unknown += 1;
    if (t.needFix === true) byNeedFix.yes += 1;
    else if (t.needFix === false) byNeedFix.no += 1;
    else byNeedFix.unknown += 1;
    if (t.durationSec > 0) {
      durSum += t.durationSec;
      durN += 1;
    }
    const pid = t.projectId ?? "_";
    const cur = projectMap.get(pid) ?? {
      id: pid,
      name: t.projectName ?? pid,
      total: 0,
      failed: 0,
    };
    cur.total += 1;
    if (t.status === "failed") cur.failed += 1;
    projectMap.set(pid, cur);
  }

  // 配置里的项目即使还没任务也列出来
  for (const p of config.projects) {
    if (!projectMap.has(p.id)) {
      projectMap.set(p.id, {
        id: p.id,
        name: p.name,
        total: 0,
        failed: 0,
      });
    }
  }

  return {
    theme: "felix",
    title: "Felix · OPS",
    busy: isBusy(),
    cron: config.schedule.cron,
    lookbackMinutes: config.schedule.lookbackMinutes,
    model: config.cursor.model,
    keywords: config.feishu.keywords,
    baseBranch: config.git.baseBranch,
    mrTargets: config.git.mrTargets,
    projects: config.projects.map((p) => ({
      id: p.id,
      name: p.name,
      chatId: p.chatId,
      chatIds: p.chatIds ?? [],
    })),
    processedMessages: countProcessedMessages(),
    stats,
    today,
    byRisk,
    byNeedFix,
    byProject: [...projectMap.values()],
    avgDurationSec: durN ? Math.round(durSum / durN) : 0,
    tasks,
    updatedAt: new Date().toISOString(),
  };
}
