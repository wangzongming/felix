import { loadConfig } from "../../config/load.js";
import { runOnce } from "../../pipeline/run.js";

export async function runCommand(opts: { dryRun?: boolean }): Promise<void> {
  const config = loadConfig();
  await runOnce(config, { dryRun: opts.dryRun });
}
