import cron from "node-cron";
import { loadConfig } from "../../config/load.js";
import { runOnce } from "../../pipeline/run.js";

export async function watchCommand(): Promise<void> {
  const config = loadConfig();
  if (!cron.validate(config.schedule.cron)) {
    throw new Error(`非法 cron: ${config.schedule.cron}`);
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
