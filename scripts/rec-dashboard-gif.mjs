#!/usr/bin/env node
/**
 * 流畅录制大屏 GIF：CDP screencast 高帧截帧 → ffmpeg
 */
import { spawn, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import Database from "better-sqlite3";

const OUT_GIF = "/data/felix/docs/felix-dashboard.gif";
const WORK = "/tmp/felix-dash-rec3";
const W = 1920;
const H = 1080;
const DUR_MS = 10000;
const CAPTURE_W = 1600;
const CAPTURE_H = 900;

fs.rmSync(WORK, { recursive: true, force: true });
fs.mkdirSync(path.join(WORK, "frames"), { recursive: true });

function sh(cmd) {
  console.log("$", cmd);
  execSync(cmd, { stdio: "inherit", shell: "/bin/bash" });
}

const db = new Database("/root/.felix/felix.db");
const row = db.prepare("SELECT substr(id,1,8) id, status FROM tasks ORDER BY updated_at DESC LIMIT 1").get();
console.log("task", row);

async function main() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: "/data/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars", "--autoplay-policy=no-user-gesture-required"],
  });
  // 稍小视口换更高截帧密度，观感更顺
  const page = await browser.newPage({ viewport: { width: CAPTURE_W, height: CAPTURE_H }, deviceScaleFactor: 1 });

  let phase = "standby";
  // 加快大屏拉数，状态切换更跟手
  await page.route("http://127.0.0.1:19876/", async (route) => {
    if (route.request().resourceType() !== "document") return route.continue();
    const res = await route.fetch();
    let html = await res.text();
    html = html.replace(/acc=2\.5/g, "acc=0.4");
    await route.fulfill({
      status: 200,
      contentType: "text/html; charset=utf-8",
      body: html,
    });
  });
  await page.route("**/api/state**", async (route) => {
    const res = await route.fetch();
    const raw = await res.json();
    const now = new Date().toISOString();
    const base = raw.tasks?.[0] || {
      id: "demo-bug", shortId: "demo-bug", messageId: "om_demo",
      projectId: "felix-test", projectName: "Felix", plan: [],
      needFix: null, risk: "high", dataImpactAffected: true, dataImpactDetail: "",
      mrUrl: null, createdAt: now, durationSec: 12,
    };
    if (phase === "analyzing") {
      raw.busy = true;
      raw.tasks = [{
        ...base, status: "analyzing",
        summary: "支付回调 5xx · 正在定位根因",
        rootCause: "", error: null, risk: "high", needFix: null,
        dataImpactAffected: true, dataImpactDetail: "订单状态延迟",
        updatedAt: now, createdAt: now,
      }, ...(raw.tasks || []).slice(0, 17)];
    } else if (phase === "failed") {
      raw.busy = false;
      raw.tasks = [{
        ...base, status: "failed",
        summary: "检测到 Bug：支付回调连续 5xx，自动修复中断",
        rootCause: "webhook 鉴权头缺失导致上游拒绝",
        error: "cursor.analyze timeout · exit 1",
        risk: "high", needFix: true,
        dataImpactAffected: true, dataImpactDetail: "部分订单未落库",
        updatedAt: now, createdAt: now,
      }, ...(raw.tasks || []).slice(0, 17)];
    }
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(raw) });
  });

  await page.goto("http://127.0.0.1:19876/", { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1500);

  const cdp = await page.context().newCDPSession(page);
  let frameIdx = 0;
  let writing = Promise.resolve();
  const framesDir = path.join(WORK, "frames");

  cdp.on("Page.screencastFrame", (frame) => {
    const i = frameIdx++;
    const file = path.join(framesDir, `f${String(i).padStart(5, "0")}.jpg`);
    writing = writing.then(() => fs.promises.writeFile(file, Buffer.from(frame.data, "base64")));
    cdp.send("Page.screencastFrameAck", { sessionId: frame.sessionId }).catch(() => {});
  });

  await cdp.send("Page.startScreencast", {
    format: "jpeg",
    quality: 72,
    maxWidth: CAPTURE_W,
    maxHeight: CAPTURE_H,
    everyNthFrame: 1,
  });

  console.log("→ standby");
  await page.waitForTimeout(2000);
  console.log("→ analyzing");
  phase = "analyzing";
  await page.waitForTimeout(2800);
  console.log("→ failed / BUG");
  phase = "failed";
  await page.waitForTimeout(4500);

  await cdp.send("Page.stopScreencast");
  await writing;
  await browser.close();
  db.close();

  const n = fs.readdirSync(framesDir).filter((f) => f.endsWith(".jpg")).length;
  const actualFps = Math.max(12, Math.min(30, Math.round(n / (DUR_MS / 1000))));
  console.log("frames", n, "native fps", actualFps);

  const mp4 = path.join(WORK, "capture.mp4");
  // 按真实截帧率播放，不做插帧（插帧会更卡）
  sh(
    `ffmpeg -y -framerate ${actualFps} -i ${framesDir}/f%05d.jpg -c:v libx264 -preset fast -crf 16 -pix_fmt yuv420p ${mp4}`,
  );

  const palette = path.join(WORK, "palette.png");
  const out = path.join(WORK, "out.gif");
  // GIF 用原生帧率；宽度 1280 控体积
  sh(
    `ffmpeg -y -i ${mp4} -vf "fps=${actualFps},scale=1280:-1:flags=lanczos,palettegen=max_colors=220:stats_mode=diff" ${palette}`,
  );
  sh(
    `ffmpeg -y -i ${mp4} -i ${palette} -lavfi "fps=${actualFps},scale=1280:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=sierra2_4a:diff_mode=rectangle" -loop 0 ${out}`,
  );

  let size = fs.statSync(out).size;
  console.log("gif MB", (size / 1024 / 1024).toFixed(2));
  if (size > 28 * 1024 * 1024) {
    sh(`ffmpeg -y -i ${mp4} -vf "fps=${actualFps},scale=1120:-1:flags=lanczos,palettegen=max_colors=160:stats_mode=diff" ${palette}`);
    sh(`ffmpeg -y -i ${mp4} -i ${palette} -lavfi "fps=${actualFps},scale=1120:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=2" -loop 0 ${out}`);
    size = fs.statSync(out).size;
    console.log("gif MB", (size / 1024 / 1024).toFixed(2));
  }

  fs.copyFileSync(out, OUT_GIF);
  console.log("wrote", OUT_GIF, (fs.statSync(OUT_GIF).size / 1024 / 1024).toFixed(2), "MB");
}

main().catch((e) => { console.error(e); process.exit(1); });
