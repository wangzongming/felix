import { startDashboardServer } from "../../dashboard/server.js";

export async function dashboardCommand(opts: { port?: string }): Promise<void> {
  const port = opts.port
    ? Number(opts.port)
    : Number(process.env.FELIX_DASHBOARD_PORT) || 19876;
  if (!Number.isFinite(port) || port <= 0) {
    throw new Error(`非法端口: ${opts.port}`);
  }

  const { url } = await startDashboardServer({ port });
  console.log(`Felix dashboard → ${url}`);
  console.log("Ctrl+C 退出");

  await new Promise<void>(() => {
    /* keep alive */
  });
}
