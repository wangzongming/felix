import os from "node:os";
import path from "node:path";

export function expandHome(p: string): string {
  if (p.startsWith("~/")) return path.join(os.homedir(), p.slice(2));
  if (p === "~") return os.homedir();
  return p;
}

export function dataDir(): string {
  return path.join(os.homedir(), ".felix");
}

export function defaultConfigPath(): string {
  return process.env.FELIX_CONFIG
    ? expandHome(process.env.FELIX_CONFIG)
    : path.join(dataDir(), "config.yaml");
}

export function dbPath(): string {
  return path.join(dataDir(), "felix.db");
}

export function lockPath(): string {
  return path.join(dataDir(), "lock");
}

export function apiKeyPath(): string {
  return path.join(dataDir(), "api-key");
}
