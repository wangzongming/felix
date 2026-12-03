import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import {
  ConfigSchema,
  DEFAULT_CONFIG,
  type AppConfig,
  type ProjectConfig,
} from "./schema.js";
import { dataDir, defaultConfigPath, expandHome } from "./paths.js";
import { assertUniqueChatIds, projectChatIds } from "./project-chats.js";

const MINIMAL_YAML = `projects: []
`;

export function ensureDataDir(): void {
  fs.mkdirSync(dataDir(), { recursive: true });
}

/** 确保配置文件存在（不存在则写最小模板），返回路径 */
export function ensureConfigFile(configPath = defaultConfigPath()): string {
  ensureDataDir();
  if (!fs.existsSync(configPath)) {
    fs.mkdirSync(path.dirname(configPath), { recursive: true });
    fs.writeFileSync(configPath, MINIMAL_YAML, "utf8");
  }
  return configPath;
}

export function loadConfig(configPath = defaultConfigPath()): AppConfig {
  ensureConfigFile(configPath);
  const raw = (YAML.parse(fs.readFileSync(configPath, "utf8")) ?? {}) as Record<
    string,
    unknown
  >;
  const merged = {
    ...DEFAULT_CONFIG,
    ...raw,
    feishu: { ...DEFAULT_CONFIG.feishu, ...(raw.feishu as object) },
    cursor: { ...DEFAULT_CONFIG.cursor, ...(raw.cursor as object) },
    schedule: { ...DEFAULT_CONFIG.schedule, ...(raw.schedule as object) },
    git: { ...DEFAULT_CONFIG.git, ...(raw.git as object) },
    gitlab: { ...DEFAULT_CONFIG.gitlab, ...(raw.gitlab as object) },
    projects: (raw.projects as AppConfig["projects"]) ?? [],
  };
  const config = normalize(ConfigSchema.parse(merged));
  assertUniqueChatIds(config.projects);
  return config;
}

function normalize(config: AppConfig): AppConfig {
  return {
    ...config,
    cursor: {
      ...config.cursor,
      extraDirs: config.cursor.extraDirs.map(expandHome),
    },
    git: {
      ...config.git,
      worktreeRoot: expandHome(config.git.worktreeRoot),
    },
    projects: config.projects.map((p) => {
      const chats = projectChatIds({
        ...p,
        localPath: expandHome(p.localPath),
      });
      return {
        ...p,
        localPath: expandHome(p.localPath),
        chatId: p.chatId || chats[0] || "",
        chatIds: chats,
      };
    }),
  };
}

function diffObj<T extends Record<string, unknown>>(
  value: T,
  defaults: T,
): Partial<T> {
  const out: Partial<T> = {};
  for (const key of Object.keys(value) as (keyof T)[]) {
    const v = value[key];
    const d = defaults[key];
    if (JSON.stringify(v) !== JSON.stringify(d)) {
      out[key] = v;
    }
  }
  return out;
}

function projectWritable(p: ProjectConfig): Record<string, unknown> {
  const chats = projectChatIds(p);
  const out: Record<string, unknown> = {
    id: p.id,
    name: p.name,
    chatId: chats[0] ?? p.chatId,
    localPath: p.localPath,
  };
  if (chats.length > 1) out.chatIds = chats.slice(1);
  if (p.remote !== "origin") out.remote = p.remote;
  if (p.gitlabPath) out.gitlabPath = p.gitlabPath;
  return out;
}

/** 只写与默认不同的字段，避免配置文件膨胀 */
function toWritable(config: AppConfig): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const feishu = diffObj(
    config.feishu as unknown as Record<string, unknown>,
    DEFAULT_CONFIG.feishu as unknown as Record<string, unknown>,
  );
  if (Object.keys(feishu).length) out.feishu = feishu;

  const cursor = diffObj(
    config.cursor as unknown as Record<string, unknown>,
    DEFAULT_CONFIG.cursor as unknown as Record<string, unknown>,
  );
  if (Object.keys(cursor).length) out.cursor = cursor;

  const schedule = diffObj(
    config.schedule as unknown as Record<string, unknown>,
    DEFAULT_CONFIG.schedule as unknown as Record<string, unknown>,
  );
  if (Object.keys(schedule).length) out.schedule = schedule;

  const gitDefaults = {
    ...DEFAULT_CONFIG.git,
    worktreeRoot: expandHome(DEFAULT_CONFIG.git.worktreeRoot),
  };
  const git = diffObj(
    config.git as unknown as Record<string, unknown>,
    gitDefaults as unknown as Record<string, unknown>,
  );
  if (Object.keys(git).length) out.git = git;

  const gitlab = diffObj(
    config.gitlab as unknown as Record<string, unknown>,
    DEFAULT_CONFIG.gitlab as unknown as Record<string, unknown>,
  );
  if (Object.keys(gitlab).length) out.gitlab = gitlab;

  out.projects = config.projects.map(projectWritable);
  return out;
}

export function saveConfig(config: AppConfig, configPath = defaultConfigPath()): void {
  ensureDataDir();
  fs.mkdirSync(path.dirname(configPath), { recursive: true });
  fs.writeFileSync(configPath, YAML.stringify(toWritable(config)), "utf8");
}
