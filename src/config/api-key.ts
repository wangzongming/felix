import fs from "node:fs";
import { apiKeyPath, dataDir } from "./paths.js";

export function readStoredApiKey(): string | undefined {
  const file = apiKeyPath();
  if (!fs.existsSync(file)) return undefined;
  const key = fs.readFileSync(file, "utf8").trim();
  return key || undefined;
}

export function writeApiKey(key: string): void {
  fs.mkdirSync(dataDir(), { recursive: true });
  const file = apiKeyPath();
  fs.writeFileSync(file, `${key.trim()}\n`, { mode: 0o600 });
  fs.chmodSync(file, 0o600);
}

/** 环境变量优先，否则读 ~/.felix/api-key */
export function resolveApiKey(envName: string): string | undefined {
  return process.env[envName]?.trim() || readStoredApiKey();
}
