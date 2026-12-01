import fs from "node:fs";
import { ensureDataDir } from "../config/load.js";
import { lockPath } from "../config/paths.js";

/** 判断锁文件是否残留：持有进程已不存在，或文件为空且超过 10 秒 */
function isStaleLock(p: string): boolean {
  try {
    const content = fs.readFileSync(p, "utf8").trim();
    if (!content) {
      return Date.now() - fs.statSync(p).mtimeMs > 10_000;
    }
    process.kill(Number(content), 0);
    return false;
  } catch (err) {
    // process.kill 抛出 ESRCH 表示进程不存在；EPERM 表示进程存在
    return (err as NodeJS.ErrnoException).code === "ESRCH";
  }
}

export function acquireLock(): boolean {
  ensureDataDir();
  const p = lockPath();
  if (fs.existsSync(p) && isStaleLock(p)) {
    fs.rmSync(p, { force: true });
  }
  try {
    const fd = fs.openSync(p, "wx");
    fs.writeFileSync(fd, String(process.pid));
    fs.closeSync(fd);
    return true;
  } catch {
    return false;
  }
}

export function releaseLock(): void {
  try {
    fs.unlinkSync(lockPath());
  } catch {
    /* ignore */
  }
}
