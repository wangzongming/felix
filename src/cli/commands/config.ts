import { spawn } from "node:child_process";
import { ensureConfigFile } from "../../config/load.js";

function resolveEditor(): { cmd: string; args: string[]; shell?: boolean } {
  const fromEnv = process.env.VISUAL || process.env.EDITOR;
  if (fromEnv) {
    const parts = fromEnv.split(/\s+/).filter(Boolean);
    return { cmd: parts[0]!, args: parts.slice(1) };
  }
  if (process.platform === "darwin") {
    // shell PATH 里常没有 cursor CLI，用 Cursor.app 打开
    return { cmd: "open", args: ["-a", "Cursor"] };
  }
  return { cmd: "vi", args: [] };
}

/** 打开配置文件 */
export async function configCommand(): Promise<void> {
  const file = ensureConfigFile();
  const { cmd, args, shell } = resolveEditor();

  await new Promise<void>((resolve, reject) => {
    const child = spawn(cmd, [...args, file], {
      stdio: "inherit",
      shell: shell ?? process.platform === "win32",
    });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0 || code === null) resolve();
      else reject(new Error(`${cmd} 退出码 ${code}`));
    });
  });
}
