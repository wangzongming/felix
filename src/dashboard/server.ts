import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig } from "../config/load.js";
import { buildDashboardHtml } from "./page.js";
import { getDashboardState } from "./state.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ICON_FILES: Record<string, { file: string; type: string }> = {
  "/favicon.png": { file: "assets/favicon.png", type: "image/png" },
  "/icon.png": { file: "assets/felix-icon.png", type: "image/png" },
  "/icon-64.png": { file: "assets/icon-64.png", type: "image/png" },
};

export interface DashboardServerOptions {
  port?: number;
}

export async function startDashboardServer(
  opts: DashboardServerOptions = {},
): Promise<{ port: number; url: string }> {
  const port =
    opts.port ?? (Number(process.env.FELIX_DASHBOARD_PORT) || 19876);
  const page = buildDashboardHtml();

  const server = http.createServer((req, res) => {
    const url = req.url ?? "/";
    if (url.startsWith("/api/state")) {
      const body = JSON.stringify(getDashboardState(loadConfig()));
      res.writeHead(200, {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
        "access-control-allow-origin": "*",
      });
      res.end(body);
      return;
    }

    const icon = ICON_FILES[url.split("?")[0] ?? ""];
    if (icon) {
      try {
        const buf = fs.readFileSync(path.join(ROOT, icon.file));
        res.writeHead(200, {
          "content-type": icon.type,
          "cache-control": "public, max-age=86400",
        });
        res.end(buf);
        return;
      } catch {
        /* fall through */
      }
    }

    if (url === "/" || url.startsWith("/index") || url.startsWith("/?")) {
      res.writeHead(200, {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
      });
      res.end(page);
      return;
    }

    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("not found");
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "0.0.0.0", () => resolve());
  });

  return { port, url: `http://127.0.0.1:${port}/` };
}
