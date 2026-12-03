import cron from "node-cron";
import { execSync } from "node:child_process";
import { loadConfig } from "../../config/load.js";
import { startDashboardServer } from "../../dashboard/server.js";
import { runOnce } from "../../pipeline/run.js";

const DASHBOARD_PORT = Number(process.env.FELIX_DASHBOARD_PORT) || 19876;

function freeDashboardPort(port: number): void {
  try {
    const out = execSync(`ss -tlnp sport = :${port}`, { encoding: "utf8" });
    const m = out.match(/pid=(\d+)/);
    if (m) {
      process.kill(Number(m[1]), "SIGTERM");
      execSync("sleep 0.4");
    }
  } catch {
    /* ignore */
  }
}

export async function watchCommand(): Promise<void> {
  const config = loadConfig();
  if (!cron.validate(config.schedule.cron)) {
    throw new Error(`非法 cron: ${config.schedule.cron}`);
  }

  try {
    const { url } = await startDashboardServer({ port: DASHBOARD_PORT });
    console.log(`dashboard → ${url}`);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "EADDRINUSE") {
      freeDashboardPort(DASHBOARD_PORT);
      try {
        const { url } = await startDashboardServer({ port: DASHBOARD_PORT });
        console.log(`dashboard → ${url}`);
      } catch (err2) {
        console.error("dashboard 启动失败:", err2);
      }
    } else {
      console.error("dashboard 启动失败:", err);
    }
  }

  console.log(`watch cron=${config.schedule.cron}`);
  const tick = async () => {
    try {
      await runOnce(loadConfig());
    } catch (err) {
      console.error("tick 失败:", err);
    }
  };

  await tick();
  cron.schedule(config.schedule.cron, () => {
    void tick();
  });
}
