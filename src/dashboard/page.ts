import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** 从真实源码截取工作区打字机内容 */
function loadCodeSetsJson(): string {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
  const files: [string, string][] = [
    ["watch.ts", "src/cli/commands/watch.ts"],
    ["ingest.ts", "src/pipeline/ingest.ts"],
    ["analyze.ts", "src/pipeline/analyze.ts"],
    ["fix.ts", "src/pipeline/fix.ts"],
    ["run.ts", "src/pipeline/run.ts"],
    ["notify.ts", "src/pipeline/notify.ts"],
  ];
  const sets = files.map(([file, rel]) => {
    let lines = [`# missing ${rel}`];
    try {
      lines = fs
        .readFileSync(path.join(root, rel), "utf8")
        .split("\n")
        .map((l) => l.replace(/\t/g, "  ").slice(0, 78))
        .filter((l) => l.trim().length > 0)
        .slice(0, 16);
    } catch {
      /* keep fallback */
    }
    return { file, lines };
  });
  return JSON.stringify(sets);
}

/** 项目图标 data URI（favicon + 左上角 logo） */
function loadIconDataUri(): string {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
  const file = path.join(root, "assets/icon-64.png");
  try {
    return `data:image/png;base64,${fs.readFileSync(file).toString("base64")}`;
  } catch {
    return "";
  }
}

/** Felix 自研作战大屏（1920×1080 固定板 + 8 腿 IK 巡检蛛） */
export function buildDashboardHtml(): string {
  const CODESETS_JSON = loadCodeSetsJson();
  const ICON_URI = loadIconDataUri();
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Felix · 飞书告警自动修复</title>
${ICON_URI ? `<link rel="icon" type="image/png" href="${ICON_URI}">` : ""}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800;900&family=JetBrains+Mono:wght@400;600;700;800&family=Noto+Sans+SC:wght@500;700;900&display=swap" rel="stylesheet">
<style>
:root{
  --bg:#0a0c12; --panel:#141822; --panel-2:#1a2030; --line:#2c3348; --line-2:#3a4258;
  --ink:#e8ebf4; --ink-2:#c5cad8; --mute:#8b93a7; --dim:#5c657a;
  --cyan:#45e6f5; --joint:#45e6f5; --good:#35e08a; --bad:#ff4d5e; --warn:#ffcc33; --sticky:#ffd23f;
  --stage:#0e121c; --wall:#151a26; --wall-2:#10141e; --floor:#0c1018;
  --desk:#1b2130; --desk-front:#141924; --metal:#2a3142; --screen:#0a1018;
  --mono:"JetBrains Mono","Noto Sans SC",ui-monospace,Menlo,monospace;
  --display:"Archivo","Noto Sans SC",system-ui,sans-serif;
  --s:.5; color-scheme:dark;
}
*{box-sizing:border-box}
html,body{height:100%;margin:0;background:#030407;color:var(--ink);font-family:var(--mono);overflow:hidden}
.wrap{height:100%;position:relative;background:radial-gradient(120% 90% at 50% -10%,#12151e 0%,#07090e 42%,#030407 100%);transition:background .35s}
.wrap.alert-green{background:radial-gradient(120% 90% at 50% -10%,#0a1a12 0%,#07100c 42%,#040806 100%)!important}
.wrap.alert-yellow{background:radial-gradient(120% 90% at 50% -10%,#1a1508 0%,#120e06 42%,#080604 100%)!important}
.wrap.alert-red{background:radial-gradient(120% 90% at 50% -10%,#2a0a10 0%,#140508 42%,#080204 100%)!important}
.glow{position:absolute;inset:0;pointer-events:none;opacity:0;z-index:2;mix-blend-mode:screen;transition:opacity .35s}
.glow.on{opacity:1}
.glow.green{background:radial-gradient(90% 70% at 100% 0%,rgba(40,220,120,.28),transparent 55%),radial-gradient(60% 50% at 50% 40%,rgba(53,224,138,.08),transparent 70%);box-shadow:inset 0 0 120px rgba(40,200,120,.25),inset 0 0 0 3px rgba(53,224,138,.32)}
.glow.yellow{background:radial-gradient(90% 70% at 100% 0%,rgba(255,190,40,.32),transparent 55%),radial-gradient(60% 50% at 50% 40%,rgba(255,200,60,.1),transparent 70%);box-shadow:inset 0 0 120px rgba(255,180,30,.28),inset 0 0 0 3px rgba(255,200,60,.38)}
.glow.red{background:radial-gradient(90% 70% at 100% 0%,rgba(255,30,58,.38),transparent 55%),radial-gradient(60% 50% at 50% 40%,rgba(255,40,60,.1),transparent 70%);box-shadow:inset 0 0 120px rgba(255,20,40,.32),inset 0 0 0 3px rgba(255,50,70,.42)}
.glow.hot{animation:siren 1.2s ease-in-out infinite}
@keyframes siren{0%,100%{opacity:.75}50%{opacity:1}}
.fit{position:relative;width:100%;height:100%;overflow:hidden;z-index:3}
.board{position:absolute;left:50%;top:50%;width:1920px;height:1080px;padding:8px;transform:translate(-50%,-50%) scale(var(--s,.5));display:grid;grid-template-rows:50px 148px 586px 250px;row-gap:10px}
.corner{position:absolute;top:0;right:0;width:220px;height:220px;overflow:hidden;opacity:0;pointer-events:none;z-index:30;transition:opacity .3s}
.corner.on{opacity:1}
.corner i{position:absolute;top:38px;right:-54px;width:280px;padding:14px 0;background:linear-gradient(90deg,#1ecf6a,#35e08a 55%,#0e8a45);color:#fff;font:900 28px/1 var(--display);letter-spacing:.18em;text-align:center;transform:rotate(45deg);box-shadow:0 8px 28px rgba(30,200,100,.45);text-shadow:0 1px 0 rgba(0,0,0,.35)}
.corner.yellow i{background:linear-gradient(90deg,#f0b020,#ffcc33 55%,#c48400);box-shadow:0 8px 28px rgba(255,180,30,.45)}
.corner.red i{background:linear-gradient(90deg,#ff1e3a,#ff4d5e 55%,#b01020);box-shadow:0 8px 28px rgba(255,30,58,.55)}
.corner i small{display:block;margin-top:6px;font:700 12px/1 var(--mono);letter-spacing:.28em;opacity:.92}
.card,.pnl{background:linear-gradient(180deg,#1a2030 0%,#141822 100%);border:1px solid var(--line);border-radius:5px;box-shadow:inset 0 1px 0 rgba(255,255,255,.04)}
.hdr{display:flex;align-items:center;gap:22px;min-width:0;padding:0 4px;color:var(--ink)}
.brand{display:flex;align-items:center;gap:12px;min-width:0}
.logo{width:42px;height:42px;border-radius:8px;background:#0b0f18;border:1px solid var(--line);display:grid;place-items:center;flex:none;overflow:hidden;padding:0}
.logo img{width:42px;height:42px;display:block;object-fit:cover}
h1{margin:0;font:800 30px/1 var(--display);letter-spacing:.02em;white-space:nowrap}
h1 em{font-style:normal;color:var(--cyan);margin:0 .1em}
h1 .zh{margin-left:8px;font:700 14px/1 var(--mono);color:var(--mute);letter-spacing:.08em}
.tagline{margin-top:3px;font:600 11px/1.25 var(--mono);color:var(--mute);letter-spacing:.02em}
.tagline small{display:block;color:var(--dim)}
.spacer{flex:1}
.goal{display:flex;align-items:center;gap:10px;min-width:220px}
.goal .gl{font:700 11px/1.2 var(--mono);color:var(--mute)}.goal .gl small{display:block;margin-top:3px;font:800 15px/1 var(--display);color:var(--ink)}
.goal .track{width:110px;height:6px;background:#0c1018;border-radius:99px;overflow:hidden;border:1px solid var(--line)}
.goal .track i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--cyan),var(--good));transition:width .4s}
#goalPct{font:800 14px/1 var(--display);color:var(--cyan);min-width:42px}
.day{font:700 12px/1.2 var(--mono);color:var(--mute);white-space:nowrap}
.clock{padding:8px 12px;border:1px solid var(--line);border-radius:5px;background:#141822;color:var(--cyan);font:800 20px/1 var(--display);letter-spacing:.08em}
.cards{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;min-height:0}
.acard{--c:#fff;min-width:0;min-height:0;padding:10px 12px 8px;display:grid;grid-template-columns:40px 1fr auto;grid-template-rows:20px 16px 18px 54px;column-gap:10px;row-gap:3px;transition:box-shadow .25s,border-color .25s,transform .25s;position:relative;overflow:hidden}
.acard::before{content:"";position:absolute;inset:0;background:linear-gradient(120deg,transparent 40%,color-mix(in srgb,var(--c) 12%,transparent) 50%,transparent 60%);transform:translateX(-120%);pointer-events:none}
.acard.on{border-color:color-mix(in srgb,var(--c) 55%,var(--line));box-shadow:0 0 0 1px color-mix(in srgb,var(--c) 22%,transparent),inset 0 0 24px color-mix(in srgb,var(--c) 10%,transparent)}
.acard.on::before{animation:cardSheen 1.8s ease-in-out infinite}
@keyframes cardSheen{0%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
.acard .av{grid-row:1/3;width:40px;height:40px;border-radius:8px;background:#0d121c;border:1px solid var(--line);overflow:hidden;position:relative}
.acard .av img{width:100%;height:100%;display:block}
.acard .pulse{position:absolute;inset:-2px;border-radius:9px;border:1px solid color-mix(in srgb,var(--c) 60%,transparent);opacity:0;pointer-events:none}
.acard.on .pulse{animation:cardPulse 1.4s ease-out infinite}
@keyframes cardPulse{0%{opacity:.7;transform:scale(.92)}100%{opacity:0;transform:scale(1.25)}}
.acard .k{font:800 15px/1 var(--display);letter-spacing:.04em;color:var(--c);align-self:end}
.acard .zh{font:700 11px/1 var(--mono);color:var(--mute);align-self:start}
.acard .tag{grid-column:3;grid-row:1/3;align-self:center;justify-self:end;padding:3px 7px;border:1px solid color-mix(in srgb,var(--c) 35%,var(--line));border-radius:3px;font:800 9px/1 var(--mono);color:var(--c);letter-spacing:.06em}
.acard .role{grid-column:1/-1;font:600 10px/1.2 var(--mono);color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.acard .row{grid-column:1/-1;display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.acard .outs{font:800 20px/1 var(--display);color:var(--ink)}
.acard .outs small{font:700 10px/1 var(--mono);color:var(--mute);margin-left:4px}
.acard .say{font:600 10px/1 var(--mono);color:var(--c);max-width:55%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.9}
.acard .chart{grid-column:1/-1;height:48px;border-radius:4px;background:#0a0e16;border:1px solid #1b2130;overflow:hidden;position:relative}
.acard .chart canvas{width:100%;height:100%;display:block}
.acard .bar{position:absolute;left:8px;right:8px;bottom:6px;height:3px;background:#121722;border-radius:99px;overflow:hidden}
.acard .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--c),#e6fdff);transition:width .4s}
.mid{display:grid;grid-template-columns:1340px minmax(0,1fr);gap:10px;min-height:0}
.stage{position:relative;background:var(--stage);border:1px solid var(--line);border-radius:5px;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,255,255,.02)}
.stage canvas{display:block;width:100%;height:100%}
.stage .wm{position:absolute;right:10px;bottom:8px;font:700 10px/1 var(--mono);color:rgba(255,255,255,.12);letter-spacing:.12em;pointer-events:none}
.side{display:grid;grid-template-rows:392px minmax(0,1fr);gap:10px;min-height:0}
.pnl{min-height:0;display:flex;flex-direction:column}
.pnl.fly{padding:0;position:relative;overflow:hidden}
.pnl.fly canvas{position:absolute;inset:0;width:100%;height:100%}
.fh{position:absolute;left:12px;top:10px;z-index:2;pointer-events:none}
.fh h2{margin:0;font:800 13px/1 var(--display);letter-spacing:.1em}.fh h2 i{margin-left:6px;font:700 10px/1 var(--mono);color:var(--mute);font-style:normal}
.fh p{margin:4px 0 0;font:600 10px/1.3 var(--mono);color:var(--mute)}
.fhud{position:absolute;left:12px;right:12px;bottom:12px;z-index:2;pointer-events:none}
.fhud>span{display:block;font:700 10px/1 var(--mono);color:var(--mute);letter-spacing:.06em}
.fhud>b{display:block;margin:4px 0 8px;font:900 34px/1 var(--display);color:var(--cyan)}
.kv2{display:flex;justify-content:space-between;gap:8px;margin-top:4px;font:700 10px/1.3 var(--mono);color:var(--mute)}
.kv2 em{font-style:normal;color:var(--ink);font-weight:800}
.fnote{position:absolute;left:12px;right:12px;bottom:4px;z-index:2;font:600 9px/1.3 var(--mono);color:var(--dim);pointer-events:none}
.ph{display:flex;justify-content:space-between;align-items:baseline;padding:10px 12px 0;gap:8px}
.ph h2{margin:0;font:800 13px/1 var(--display);letter-spacing:.08em}.ph h2 i{margin-left:6px;font:700 10px/1 var(--mono);color:var(--mute);font-style:normal}
.ph .r{font:700 10px/1 var(--mono);color:var(--dim)}
.scroll-track{will-change:transform}
.bot{display:grid;grid-template-columns:652px 620px minmax(0,1fr);gap:10px;min-height:0}
.bot>.pnl{padding:0}
.side>.pnl.feed-pnl{display:grid;grid-template-rows:auto minmax(0,1fr);min-height:0}
.pnl.rules-pnl{display:grid;grid-template-rows:auto minmax(0,1fr) auto;min-height:0}
.pnl.review{display:grid;grid-template-rows:auto minmax(0,1fr) 98px;min-height:0}
.rv{display:grid;grid-template-columns:1.15fr .85fr;gap:10px;padding:6px 12px 4px;min-height:0;overflow:hidden}
.rv>div{min-height:0;overflow:hidden;display:flex;flex-direction:column}
.tk{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:4px;flex-shrink:0}
.tk .id{font:800 12px/1 var(--mono);color:var(--cyan)}
.tk b{font:800 13px/1 var(--display)}
.chip{padding:2px 6px;border:1px solid var(--line);border-radius:3px;font:700 9px/1.2 var(--mono);color:var(--mute)}
.stats{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:4px;flex-shrink:0}
.stats span{font:700 10px/1.2 var(--mono);color:var(--mute)}.stats span b{color:var(--ink);margin-left:4px}
.qbox{flex:1;min-height:56px;max-height:78px;background:#070b12;border:1px solid #16301f;border-radius:4px;overflow:hidden;position:relative;box-shadow:inset 0 0 18px rgba(20,255,120,.04)}
.qbox::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,.12) 3px);pointer-events:none}
.qbox canvas{width:100%;height:100%;display:block}
.chk{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:3px;overflow:hidden;flex:1;min-height:0}
.chk li{display:flex;justify-content:space-between;gap:8px;padding:4px 7px;background:#0d121c;border:1px solid var(--line);border-radius:3px;font:700 10px/1.2 var(--mono);flex-shrink:0}
.chk li em{font-style:normal;color:var(--good)}.chk li.bad em{color:var(--bad)}
.verdict{margin-top:6px;padding:7px 8px;border:1px solid var(--line);border-radius:4px;background:#0d121c;display:flex;justify-content:space-between;font:800 12px/1 var(--display);flex-shrink:0}
.verdict.ok{color:var(--good);border-color:color-mix(in srgb,var(--good) 40%,var(--line))}
.verdict.bad{color:var(--bad);border-color:color-mix(in srgb,var(--bad) 40%,var(--line))}
.matrix-wrap{overflow:hidden;position:relative;border:1px solid #0f3d22;border-radius:4px;background:#020805;isolation:isolate;min-height:0}
.matrix-wrap.fixed{margin:0 10px 8px;height:98px;flex:none}
.matrix-wrap.fill{margin:0 10px 8px;flex:1;min-height:0}
.matrix-wrap .mx-label{position:absolute;left:8px;top:4px;z-index:3;font:800 9px/1 var(--mono);letter-spacing:.14em;color:#1aff7a;opacity:.7;text-shadow:0 0 8px rgba(26,255,122,.55);pointer-events:none}
.matrix-wrap canvas.mx-rain{position:absolute;inset:0;width:100%;height:100%;opacity:.32;pointer-events:none;z-index:0}
.matrix-wrap .scroll-track{position:relative;z-index:1;padding-top:16px}
.matrix{font:600 11px/1.45 "JetBrains Mono",ui-monospace,Menlo,monospace;color:#19ff7a}
.matrix .mx-row{display:grid;gap:6px;padding:1px 10px;white-space:nowrap;text-shadow:0 0 6px rgba(26,255,122,.35)}
.matrix .mx-row.cols5{grid-template-columns:54px 72px 1fr 70px 44px}
.matrix .mx-row.cols4{grid-template-columns:54px 64px 1fr 78px}
.matrix .mx-row.colsR{grid-template-columns:1fr auto auto 14px}
.matrix .mx-row .ts{color:#0f8f4a}.matrix .mx-row .id{color:#9dffc4;font-weight:800}
.matrix .mx-row .msg{color:#1aff7a;overflow:hidden;text-overflow:ellipsis}
.matrix .mx-row .st{color:#7dffa8}.matrix .mx-row .st.bad{color:#ff4d5e;text-shadow:0 0 6px rgba(255,77,94,.45)}
.matrix .mx-row .st.ship{color:#ffd23f;text-shadow:0 0 6px rgba(255,210,63,.4)}
.matrix .mx-row .dur{color:#0f8f4a;text-align:right}
.matrix .mx-row .nm{color:#9dffc4}.matrix .mx-row .op{color:#45e6f5}.matrix .mx-row .val{color:#1aff7a}
.matrix .mx-row .dot{width:7px;height:7px;border-radius:50%;background:#1aff7a;box-shadow:0 0 6px #1aff7a;align-self:center}
.matrix .mx-row.bad .dot{background:#ff4d5e;box-shadow:0 0 6px #ff4d5e}
.matrix .mx-row.bad .nm,.matrix .mx-row.bad .val{color:#ff4d5e}
.matrix .mx-hd{padding:4px 10px 2px;font:800 10px/1.2 var(--mono);color:#0f8f4a;letter-spacing:.08em}
.matrix .mx-row.ghost{opacity:.35;filter:blur(.2px)}
.matrix .mx-row.hi{background:linear-gradient(90deg,rgba(26,255,122,.12),transparent);box-shadow:inset 3px 0 0 #1aff7a}
.matrix-wrap::before,.matrix-wrap::after{content:"";position:absolute;left:0;right:0;z-index:2;pointer-events:none;height:18px}
.matrix-wrap::before{top:0;background:linear-gradient(#020805,transparent)}
.matrix-wrap::after{bottom:0;height:22px;background:linear-gradient(transparent,#020805)}
.matrix-wrap .scan{position:absolute;left:0;right:0;height:18px;background:linear-gradient(transparent,rgba(26,255,122,.08),transparent);animation:mxScan 2.8s linear infinite;z-index:2;pointer-events:none}
@keyframes mxScan{0%{top:-20%}100%{top:110%}}
.flow{padding:0 12px 10px}
.fl{display:block;font:700 10px/1.3 var(--mono);color:var(--dim);margin-bottom:6px}
.chips{display:flex;flex-wrap:wrap;gap:5px}
.chips span{padding:3px 8px;border:1px solid var(--line);border-radius:99px;font:700 10px/1 var(--mono);color:var(--mute)}
.chips span.on{background:var(--cyan);border-color:var(--cyan);color:#061018}
.code{margin:8px 12px 12px;flex:1;min-height:0;background:#0a0e16;border:1px solid var(--line);border-radius:4px;overflow-x:hidden;overflow-y:auto;padding:8px 10px;font:600 11px/1.55 var(--mono);white-space:pre;position:relative;scrollbar-width:none}
.code::-webkit-scrollbar{display:none;width:0;height:0}
.code .fn{color:var(--cyan);margin-bottom:4px;display:flex;justify-content:space-between;gap:8px}
.code .fn i{font-style:normal;color:var(--dim);font-size:10px}
.code .ln{color:#9aa3b5}.code .ln b{color:var(--dim);display:inline-block;width:28px;font-weight:700}
.code .ln.cur{color:#e6fdff;background:rgba(69,230,245,.08)}
.code .caret{display:inline-block;width:7px;height:12px;margin-left:2px;background:var(--cyan);vertical-align:-1px;animation:blink 1s step-end infinite}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){.code .caret,.matrix-wrap .scan{animation:none}}
#spider{position:absolute;left:0;top:0;width:1920px;height:1080px;pointer-events:none;z-index:20}
.bar-live{position:fixed;left:12px;bottom:10px;z-index:99;font:12px/1.4 var(--mono);color:#9ad7ff;background:rgba(6,12,22,.82);border:1px solid #2a6a8a;padding:6px 10px;border-radius:4px;pointer-events:none}
@media (prefers-reduced-motion:reduce){.glow.hot{animation:none}}
</style>
</head>
<body>
<div class="wrap" id="wrap">
  <div class="glow" id="glow"></div>
  <div class="fit" id="fit">
    <div class="board" id="board">
      <div class="corner" id="corner" aria-hidden="true"><i>OK<small>正常</small></i></div>
      <header class="hdr">
        <div class="brand">
          <span class="logo" aria-hidden="true">${ICON_URI ? `<img src="${ICON_URI}" width="42" height="42" alt="">` : ""}</span>
          <div>
            <h1>FELIX<em>·</em><span class="zh">坏了就修</span></h1>
            <div class="tagline">FROM ALERT TO MERGE REQUEST<small>盯群 · 定位 · 改码 · 开 MR · 等人审</small></div>
          </div>
        </div>
        <div class="spacer"></div>
        <div class="goal">
          <span class="gl">今日任务<small id="goalTxt">0 / 0</small></span>
          <span class="track"><i id="goalBar"></i></span>
          <span id="goalPct">0%</span>
        </div>
        <div class="day" id="dayTxt">FELIX · ---</div>
        <div class="clock" id="clock">--:--:--</div>
      </header>

      <section class="cards" id="cards" aria-label="流水线状态卡"></section>

      <section class="mid">
        <main class="stage" id="stage">
          <canvas id="sc"></canvas>
          <div class="wm">FELIX · HOLO OPS FLOOR</div>
        </main>
        <aside class="side">
          <article class="pnl fly">
            <canvas id="flyCv"></canvas>
            <div class="fh"><h2>FLYWHEEL<i>修复飞轮</i></h2><p id="flyRpm">pipeline live · in-flight 0</p></div>
            <div class="fhud">
              <span>RESOLVED · 已处理</span><b id="outBig">0</b>
              <div class="kv2"><span>ANALYZED · 已分析</span><em id="kTok">0</em></div>
              <div class="kv2"><span>FAILED · 失败</span><em id="kCost">0</em></div>
              <div class="kv2"><span>AWAITING · 待审</span><em id="kPer">0</em></div>
            </div>
            <div class="fnote">飞书告警 → Cursor → GitLab MR · 人工审核合并</div>
          </article>
          <article class="pnl feed-pnl">
            <div class="ph"><h2>LIVE FEED<i>任务流</i></h2><span class="r" id="feedMeta">0 live</span></div>
            <div class="matrix-wrap fill" id="feedPort">
              <div class="mx-label">MATRIX STREAM // LIVE FEED</div>
              <canvas class="mx-rain" id="mxRainFeed" aria-hidden="true"></canvas>
              <div class="scan"></div>
              <div class="scroll-track" id="feedTrack"><div class="matrix" id="feed"></div></div>
            </div>
          </article>
        </aside>
      </section>

      <section class="bot">
        <article class="pnl review">
          <div class="ph"><h2>REVIEW · CHECKS<i>分析核验</i></h2><span class="r" id="revMeta">REVIEWED 0</span></div>
          <div class="rv">
            <div>
              <div class="tk"><span class="id" id="rvId">T-000</span><b id="rvName">—</b><span class="chip" id="rvWf">W00</span><span class="chip" id="rvBy">by —</span></div>
              <div class="stats" id="rvStats"></div>
              <div class="qbox"><canvas id="qCv"></canvas></div>
            </div>
            <div>
              <ul class="chk" id="chk"></ul>
              <div class="verdict" id="verdict"><span>—</span><span></span></div>
            </div>
          </div>
          <div class="matrix-wrap fixed" id="rtabPort">
            <div class="mx-label">MATRIX STREAM // TASK DUMP</div>
            <canvas class="mx-rain" id="mxRain" aria-hidden="true"></canvas>
            <div class="scan"></div>
            <div class="scroll-track" id="rtabTrack"><div class="matrix" id="rtab"></div></div>
          </div>
        </article>
        <article class="pnl rules-pnl">
          <div class="ph"><h2>rules.py</h2><span class="r">FELIX PIPELINE · 流水线规则</span></div>
          <div class="matrix-wrap fill" id="rulesPort">
            <div class="mx-label">MATRIX STREAM // RULES.PY</div>
            <canvas class="mx-rain" id="mxRainRules" aria-hidden="true"></canvas>
            <div class="scan"></div>
            <div class="scroll-track" id="rulesTrack"><div class="matrix" id="rules"></div></div>
          </div>
          <div class="flow"><span class="fl">pipeline · ingest → analyze → fix → MR → review</span><div class="chips" id="chips"></div></div>
        </article>
        <article class="pnl">
          <div class="ph"><h2>WORKSPACE<i>流水线脚本</i></h2><span class="r" id="codeMeta">ts</span></div>
          <pre class="code" id="code"></pre>
        </article>
      </section>

      <canvas id="spider" aria-hidden="true"></canvas>
    </div>
  </div>
</div>
<div class="bar-live" id="bar">Felix live · connecting…</div>
<script>
(() => {
'use strict';
const TAU = Math.PI * 2;
const MON = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const MONO = '"JetBrains Mono","Noto Sans SC",ui-monospace,Menlo,monospace';
const DISP = '"Archivo","Noto Sans SC",system-ui,sans-serif';
const C = {
  cyan:'#45e6f5', joint:'#45e6f5', good:'#35e08a', bad:'#ff4d5e', warn:'#ffcc33',
  mute:'#8b93a7', dim:'#5c657a', desk:'#1b2130', deskFront:'#141924', metal:'#2a3142',
  screen:'#0a1018', wall:'#151a26', wall2:'#10141e', floor:'#0c1018', sticky:'#ffd23f'
};
const AG = [
  {k:'CHIEF',  zh:'总调度', role:'Felix watch 调度',   tag:'LLM',  col:'#f3f4f8', shape:'robot'},
  {k:'WATCH',  zh:'拉消息', role:'lark-cli 拉群',       tag:'TOOL', col:'#2fd27a', shape:'blob'},
  {k:'FILTER', zh:'过滤',   role:'去重 / 关键词',       tag:'RULE', col:'#a774ff', shape:'diamond'},
  {k:'ROUTE',  zh:'路由',   role:'群绑定项目',         tag:'LLM',  col:'#ff4458', shape:'square'},
  {k:'ANALYZE',zh:'分析',   role:'Cursor 根因分析',     tag:'LLM',  col:'#ff5cae', shape:'tri'},
  {k:'PLAN',   zh:'方案',   role:'修复计划',           tag:'LLM',  col:'#3b7cff', shape:'circle'},
  {k:'FIX',    zh:'改码',   role:'Cursor 修代码',       tag:'LLM',  col:'#25d6f0', shape:'pill'},
  {k:'PROOF',  zh:'自检',   role:'改动核验',           tag:'RULE', col:'#ff9a1f', shape:'hex'},
  {k:'GIT',    zh:'提交',   role:'commit / push',      tag:'TOOL', col:'#ffd23f', shape:'octa'},
  {k:'MR',     zh:'合并请求', role:'glab 开 MR',       tag:'TOOL', col:'#ff7b54', shape:'ghost'},
  {k:'REVIEW', zh:'人工审', role:'等人合并',           tag:'RULE', col:'#b5ef3a', shape:'tridown'},
  {k:'NOTIFY', zh:'回群',   role:'飞书进度同步',       tag:'LLM',  col:'#62e6c7', shape:'drop'},
  {k:'VAULT',  zh:'归档',   role:'标记已处理',         tag:'RULE', col:'#9aa6ff', shape:'box'},
  {k:'CRAWLER',zh:'巡检蛛', role:'巡视流水线',         tag:'PATROL', col:'#45e6f5', shape:'spider'}
];
const STATUS_AGENT = {pending:1,routed:3,analyzing:4,analyzed:5,fixing:6,mr_created:9,awaiting_review:10,failed:4};
/* 顶部合并为 7 卡；作战室仍用 14 智能体 */
const TOP = [
  {k:'CHIEF',  zh:'总调度', role:'调度 · 巡检蛛',     tag:'CORE', col:'#f3f4f8', shape:'robot',  agents:[0,13]},
  {k:'INGEST', zh:'接入',   role:'拉消息 · 过滤',     tag:'IN',   col:'#2fd27a', shape:'blob',   agents:[1,2]},
  {k:'ROUTE',  zh:'路由',   role:'群绑定项目',         tag:'LLM',  col:'#ff4458', shape:'square', agents:[3]},
  {k:'ANALYZE',zh:'研判',   role:'根因 · 方案',       tag:'LLM',  col:'#ff5cae', shape:'tri',    agents:[4,5]},
  {k:'FIX',    zh:'修复',   role:'改码 · 自检',       tag:'LLM',  col:'#25d6f0', shape:'pill',   agents:[6,7]},
  {k:'SHIP',   zh:'交付',   role:'提交 · 开 MR',      tag:'TOOL', col:'#ffd23f', shape:'octa',   agents:[8,9]},
  {k:'CLOSE',  zh:'闭环',   role:'审 · 回群 · 归档',  tag:'OUT',  col:'#62e6c7', shape:'drop',   agents:[10,11,12]}
];
const STATUS_CARD = {pending:1,routed:2,analyzing:3,analyzed:3,fixing:4,mr_created:5,awaiting_review:6,failed:3,scanning:0};
const AGENT_TO_CARD = [0,1,1,2,3,3,4,4,5,5,6,6,6,0];
const CODESETS = ${CODESETS_JSON};
const STATUS_BITS = {
  scanning:['ingest(msg)','filter.keywords','isProcessed'],
  pending:['ingest(msg)','filter.keywords','createTask'],
  routed:['route(chatId)','bind.project','worktree.add'],
  analyzing:['cursor.analyze','rootCause','risk.score'],
  analyzed:['plan.needFix','notify.feishu','markProcessed'],
  fixing:['fix.worktree','cursor.edit','proof.diff'],
  mr_created:['git.commit','git.push','glab.mr'],
  awaiting_review:['glab.mr','await.merge','notify.feishu'],
  failed:['task.failed','notify.feishu','markProcessed']
};
const STATUS_CHIP = {scanning:0,pending:0,routed:1,analyzing:2,analyzed:2,fixing:3,mr_created:4,awaiting_review:5,failed:6};
const CHIP_LABELS = ['INGEST','ROUTE','ANALYZE','FIX','SHIP','REVIEW','NOTIFY'];
const WF = [
  {id:'W01', zh:'告警修复'},
  {id:'W02', zh:'仅分析'},
  {id:'W03', zh:'失败回收'}
];

const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const pad = (n,w=2) => String(n).padStart(w,'0');
const fmt = n => Math.round(n||0).toLocaleString('en-US');
const clamp = (v,a,b) => v<a?a:v>b?b:v;
const lerp = (a,b,t) => a+(b-a)*t;
const ease = t => t<.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2;
const wrapPI = a => ((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
const rnd = (a,b) => a+Math.random()*(b-a);
const pick = a => a[(Math.random()*a.length)|0];
const hexA = (hex,a) => { const n=parseInt(hex.slice(1),16); return \`rgba(\${n>>16&255},\${n>>8&255},\${n&255},\${a})\`; };
const riskScore = r => r==='high'?.55:r==='medium'?.72:r==='low'?.92:.8;
function rr(c,x,y,w,h,r){ r=Math.min(r,w/2,h/2); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }

/* ===== scale board ===== */
function fitBoard(){
  const s = Math.min(window.innerWidth/1920, window.innerHeight/1080);
  document.documentElement.style.setProperty('--s', String(s));
}
fitBoard();
window.addEventListener('resize', fitBoard);

/* ===== agent cards ===== */
const agents = AG.map((a,i)=>({...a,i,outs:0,say:'',busy:false,prog:0}));
const topCards = TOP.map((t,i)=>({...t,i,outs:0,say:'',busy:false,prog:0,hist:Array.from({length:28},()=>0.06)}));
function drawAvatar(a){
  const cv=document.createElement('canvas'); cv.width=80; cv.height=80;
  const c=cv.getContext('2d'); const S=2; c.scale(S,S);
  const col=a.col||'#1aff7a';
  // 底板
  const g=c.createRadialGradient(20,18,2,20,20,22);
  g.addColorStop(0,hexA(col,.22)); g.addColorStop(1,'#070b12');
  c.fillStyle=g; rr(c,1,1,38,38,8); c.fill();
  c.strokeStyle=hexA(col,.45); c.lineWidth=1; rr(c,1.5,1.5,37,37,7.5); c.stroke();
  // 角标
  c.strokeStyle=hexA(col,.7); c.lineWidth=1.2;
  [[3,10,3,3,10,3],[37,10,37,3,30,3],[3,30,3,37,10,37],[37,30,37,37,30,37]].forEach(([x0,y0,x1,y1,x2,y2])=>{
    c.beginPath(); c.moveTo(x0,y0); c.lineTo(x1,y1); c.lineTo(x2,y2); c.stroke();
  });
  c.save(); c.translate(20,20); c.lineCap='round'; c.lineJoin='round';
  const k=a.k;
  if(k==='CHIEF'){
    // 指挥雷达 + 蛛眼
    c.strokeStyle=hexA(col,.35); c.lineWidth=1;
    for(let r=5;r<=13;r+=4){ c.beginPath(); c.arc(0,0,r,0,TAU); c.stroke(); }
    c.strokeStyle=col; c.beginPath(); c.moveTo(0,0); c.arc(0,0,13,-1.1,0.4); c.stroke();
    c.fillStyle=col; c.beginPath(); c.arc(0,0,2.4,0,TAU); c.fill();
    c.strokeStyle=hexA(col,.85); c.lineWidth=1.3;
    [[-4,-3,-9,-8],[-4,1,-10,0],[-3,4,-7,9]].forEach(([a,b,d,e])=>{ c.beginPath(); c.moveTo(a,b); c.lineTo(d,e); c.moveTo(-a,b); c.lineTo(-d,e); c.stroke(); });
  } else if(k==='INGEST'){
    // 漏斗接入
    c.strokeStyle=col; c.lineWidth=1.5;
    c.beginPath(); c.moveTo(-10,-8); c.lineTo(10,-8); c.lineTo(4,2); c.lineTo(4,9); c.lineTo(-4,9); c.lineTo(-4,2); c.closePath(); c.stroke();
    c.fillStyle=hexA(col,.2); c.fill();
    c.strokeStyle=hexA(col,.7); c.lineWidth=1.2;
    for(let i=0;i<3;i++){ const y=-12-i*3; c.beginPath(); c.moveTo(-6+i,y); c.quadraticCurveTo(0,y-3,6-i,y); c.stroke(); }
    c.fillStyle=col; c.fillRect(-1.5,10,3,3);
  } else if(k==='ROUTE'){
    // 路由节点
    const nodes=[[-9,-6],[9,-6],[0,9],[-9,7],[9,7]];
    c.strokeStyle=hexA(col,.55); c.lineWidth=1.2;
    [[0,2],[0,3],[0,1],[0,4]].forEach(([a,b])=>{ c.beginPath(); c.moveTo(nodes[a][0],nodes[a][1]); c.lineTo(nodes[b][0],nodes[b][1]); c.stroke(); });
    nodes.forEach((p,i)=>{ c.fillStyle=i===0?col:hexA(col,.75); c.beginPath(); c.arc(p[0],p[1],i===2?3.2:2.2,0,TAU); c.fill(); });
    c.strokeStyle=col; c.beginPath(); c.moveTo(9,-6); c.lineTo(12,-9); c.moveTo(9,-6); c.lineTo(12,-3); c.stroke();
  } else if(k==='ANALYZE'){
    // 透镜 + 节点图
    c.strokeStyle=col; c.lineWidth=1.6; c.beginPath(); c.arc(-2,-2,8,0,TAU); c.stroke();
    c.beginPath(); c.moveTo(4,4); c.lineTo(11,11); c.stroke();
    c.fillStyle=hexA(col,.15); c.beginPath(); c.arc(-2,-2,8,0,TAU); c.fill();
    c.fillStyle=col; [[-5,-4],[-1,-6],[2,-2],[-3,2]].forEach(([x,y])=>{ c.beginPath(); c.arc(x,y,1.3,0,TAU); c.fill(); });
    c.strokeStyle=hexA(col,.6); c.lineWidth=1;
    c.beginPath(); c.moveTo(-5,-4); c.lineTo(-1,-6); c.lineTo(2,-2); c.lineTo(-3,2); c.stroke();
  } else if(k==='FIX'){
    // 扳手 + 代码括号
    c.strokeStyle=col; c.lineWidth=1.6;
    c.beginPath(); c.arc(-6,-7,3.5,-.4,Math.PI*1.2); c.stroke();
    c.beginPath(); c.moveTo(-4,-5); c.lineTo(8,7); c.stroke();
    c.beginPath(); c.moveTo(6,5); c.lineTo(10,5); c.moveTo(6,9); c.lineTo(10,9); c.stroke();
    c.strokeStyle=hexA(col,.75); c.lineWidth=1.4;
    c.beginPath(); c.moveTo(-11,4); c.lineTo(-8,1); c.lineTo(-8,8); c.lineTo(-11,5); c.stroke();
    c.beginPath(); c.moveTo(3,-10); c.lineTo(6,-7); c.lineTo(6,-12); c.lineTo(3,-9); c.stroke();
  } else if(k==='SHIP'){
    // 火箭 / MR
    c.fillStyle=hexA(col,.2); c.beginPath(); c.moveTo(0,-11); c.lineTo(6,2); c.lineTo(2,2); c.lineTo(2,8); c.lineTo(-2,8); c.lineTo(-2,2); c.lineTo(-6,2); c.closePath(); c.fill();
    c.strokeStyle=col; c.lineWidth=1.4; c.stroke();
    c.fillStyle=col; c.beginPath(); c.moveTo(-4,8); c.lineTo(0,12); c.lineTo(4,8); c.fill();
    c.strokeStyle=hexA(col,.7); c.beginPath(); c.moveTo(8,-2); c.lineTo(12,2); c.lineTo(8,6); c.moveTo(8,2); c.lineTo(12,2); c.stroke();
  } else if(k==='CLOSE'){
    // 闭环印章
    c.strokeStyle=col; c.lineWidth=1.5; c.beginPath(); c.arc(0,0,10,0.2,TAU-0.6); c.stroke();
    c.beginPath(); c.moveTo(7,-8); c.lineTo(11,-4); c.lineTo(7,-4); c.closePath(); c.fillStyle=col; c.fill();
    c.strokeStyle=hexA(col,.85); c.lineWidth=2;
    c.beginPath(); c.moveTo(-5,1); c.lineTo(-1,5); c.lineTo(6,-4); c.stroke();
    c.strokeStyle=hexA(col,.35); c.lineWidth=1; c.beginPath(); c.arc(0,0,6,0,TAU); c.stroke();
  } else {
    c.fillStyle=col; c.beginPath(); c.arc(0,0,8,0,TAU); c.fill();
  }
  c.restore();
  // 底部扫描线
  c.fillStyle=hexA(col,.12); c.fillRect(4,31,32,2);
  c.fillStyle=hexA(col,.55); c.fillRect(10,31,12,2);
  return cv.toDataURL();
}
function buildCards(){
  const host=$('#cards');
  host.innerHTML = topCards.map(a => \`
    <article class="card acard" data-i="\${a.i}" style="--c:\${a.col}" id="card-\${a.i}">
      <div class="av"><img alt="" width="40" height="40" src="\${drawAvatar(a)}" style="width:100%;height:100%;object-fit:cover"><i class="pulse"></i></div>
      <div class="k">\${a.k}</div>
      <div class="zh">\${a.zh}</div>
      <div class="tag">\${a.tag}</div>
      <div class="role">\${a.role}</div>
      <div class="row"><span class="outs" data-outs>0<small>件</small></span><span class="say" data-say></span></div>
      <div class="chart"><canvas data-chart width="220" height="48"></canvas><div class="bar"><i data-bar></i></div></div>
    </article>\`).join('');
}
function renderCards(){
  topCards.forEach(a=>{
    const el=$('#card-'+a.i); if(!el) return;
    el.classList.toggle('on', a.busy || !!a.say);
    el.querySelector('[data-outs]').innerHTML = a.outs + '<small>件</small>';
    el.querySelector('[data-say]').textContent = a.say || '';
    const bar=el.querySelector('[data-bar]');
    if(bar) bar.style.width = Math.round(clamp(a.prog,0,1)*100)+'%';
  });
}
function pushCardHist(a, v){
  a.hist.push(clamp(v,0.04,1));
  if(a.hist.length>28) a.hist.shift();
}
function syncTopCards(s){
  const st=s?.stats||{};
  const nf=s?.byNeedFix||{};
  // 七卡 outs 直接绑真实指标，避免 agents 求和重复计数
  const bind=[
    {outs:st.total||0, busy:!!s?.busy||agents[0].busy, say:agents[0].say||agents[13].say},
    {outs:s?.processedMessages||0, busy:agents[1].busy||agents[2].busy, say:agents[1].say||agents[2].say},
    {outs:(st.pending||0)+(st.routed||0), busy:agents[3].busy, say:agents[3].say},
    {outs:(st.analyzing||0)+(st.analyzed||0)+(st.failed||0), busy:agents[4].busy||agents[5].busy, say:agents[4].say||agents[5].say},
    {outs:(st.fixing||0)+(nf.yes||0), busy:agents[6].busy||agents[7].busy, say:agents[6].say||agents[7].say},
    {outs:(st.mr_created||0)+(st.awaiting_review||0), busy:agents[8].busy||agents[9].busy, say:agents[8].say||agents[9].say},
    {outs:(st.awaiting_review||0)+(nf.no||0), busy:agents[10].busy||agents[11].busy||agents[12].busy, say:agents[10].say||agents[11].say}
  ];
  const maxOut=Math.max(1,...bind.map(b=>b.outs));
  topCards.forEach((tc,i)=>{
    const b=bind[i];
    tc.outs=b.outs; tc.busy=!!b.busy; tc.say=(b.say||'').slice(0,16);
    tc.prog=clamp((b.outs/maxOut)*0.75 + (b.busy?0.25:0.05), 0.06, 1);
    pushCardHist(tc, tc.prog);
  });
}
function drawCardCharts(){
  topCards.forEach(a=>{
    const el=$('#card-'+a.i); if(!el) return;
    const cv=el.querySelector('[data-chart]'); if(!cv) return;
    const dpr=Math.min(2, window.devicePixelRatio||1);
    const w=cv.clientWidth||220, h=cv.clientHeight||48;
    if(cv.width!==Math.floor(w*dpr) || cv.height!==Math.floor(h*dpr)){ cv.width=Math.floor(w*dpr); cv.height=Math.floor(h*dpr); }
    const c=cv.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,w,h);
    const hist=a.hist, n=hist.length; if(!n) return;
    const padX=4, padY=6, usable=h-padY*2-8;
    // bars
    const bw=Math.max(2,(w-padX*2)/n - 1.5);
    for(let i=0;i<n;i++){
      const v=hist[i], bh=Math.max(2,v*usable);
      const x=padX+i*((w-padX*2)/n), y=h-8-bh;
      const alpha = a.busy ? (.35+.45*(i/n)) : (.18+.3*(i/n));
      c.fillStyle=hexA(a.col, alpha);
      c.fillRect(x, y, bw, bh);
    }
    // sparkline
    c.beginPath();
    for(let i=0;i<n;i++){
      const v=hist[i], x=padX+i*((w-padX*2)/(n-1||1)), y=h-8-Math.max(2,v*usable);
      i?c.lineTo(x,y):c.moveTo(x,y);
    }
    c.strokeStyle=hexA(a.col, a.busy?.95:.55);
    c.lineWidth=1.4; c.stroke();
    // scan beam
    const sx = padX + ((animT*48 + a.i*37)%(w-padX*2));
    c.fillStyle=hexA('#e6fdff', a.busy?.18:.08);
    c.fillRect(sx-6, padY, 12, h-padY-6);
    // live tip
    if(a.busy){
      const tip=hist[n-1], tx=w-padX, ty=h-8-Math.max(2,tip*usable);
      c.fillStyle=a.col; c.beginPath(); c.arc(tx-2,ty,2.4,0,TAU); c.fill();
      c.strokeStyle=hexA(a.col,.4); c.beginPath(); c.arc(tx-2,ty,5+2*Math.sin(animT*6),0,TAU); c.stroke();
    }
    const bar=el.querySelector('[data-bar]');
    if(bar){
      const live = a.busy ? 0.4+0.55*((Math.sin(animT*3.2+a.i)+1)/2) : clamp(a.prog,0.08,0.35);
      bar.style.width = Math.round(live*100)+'%';
    }
  });
}

/* ===== desks in stage ===== */
const SW=1340-2, SH=562-2;
const desks = [
  {i:1,x:210,y:250},{i:2,x:360,y:250},{i:3,x:510,y:250},{i:4,x:660,y:250},
  {i:5,x:210,y:390},{i:6,x:360,y:390},{i:7,x:510,y:390},{i:8,x:660,y:390},
  {i:9,x:860,y:250},{i:10,x:1010,y:250},{i:11,x:860,y:390},{i:12,x:1010,y:390},
  {i:0,x:1180,y:250}
];
const packets = [];
const sparks = [];
const bubbles = [];
let ambientAcc = 0;
function deskAt(i){ return desks.find(d=>d.i===i) || desks[0]; }

function shapePath(c, shape, r){
  c.beginPath();
  if(shape==='robot'){ rr(c,-r,-r,r*2,r*2,2); }
  else if(shape==='diamond'){ c.moveTo(0,-r); c.lineTo(r,0); c.lineTo(0,r); c.lineTo(-r,0); c.closePath(); }
  else if(shape==='tri'){ c.moveTo(0,-r); c.lineTo(r*.95,r*.85); c.lineTo(-r*.95,r*.85); c.closePath(); }
  else if(shape==='tridown'){ c.moveTo(-r*.95,-r*.7); c.lineTo(r*.95,-r*.7); c.lineTo(0,r); c.closePath(); }
  else if(shape==='square'){ c.rect(-r,-r,r*2,r*2); }
  else if(shape==='hex'){ for(let i=0;i<6;i++){ const a=-Math.PI/2+i*TAU/6; const x=Math.cos(a)*r,y=Math.sin(a)*r; i?c.lineTo(x,y):c.moveTo(x,y);} c.closePath(); }
  else if(shape==='octa'){ for(let i=0;i<8;i++){ const a=Math.PI/8+i*TAU/8; const x=Math.cos(a)*r,y=Math.sin(a)*r; i?c.lineTo(x,y):c.moveTo(x,y);} c.closePath(); }
  else if(shape==='ghost'){ c.moveTo(-r*.9,-r*.2); c.quadraticCurveTo(-r*.9,-r,0,-r); c.quadraticCurveTo(r*.9,-r,r*.9,-r*.2); c.lineTo(r*.9,r); c.lineTo(r*.45,r*.5); c.lineTo(0,r); c.lineTo(-r*.45,r*.5); c.lineTo(-r*.9,r); c.closePath(); }
  else if(shape==='drop'){ c.moveTo(0,-r); c.quadraticCurveTo(r,0,0,r); c.quadraticCurveTo(-r,0,0,-r); }
  else if(shape==='pill'){ rr(c,-r,-r*.55,r*2,r*1.1,r*.55); }
  else if(shape==='box'){ c.rect(-r,-r*.85,r*2,r*1.7); }
  else if(shape==='blob'){ c.moveTo(0,-r); c.bezierCurveTo(r,-r,r,r,-0,r); c.bezierCurveTo(-r,r,-r,-r,0,-r); }
  else { c.arc(0,0,r,0,TAU); }
}

function holoFlicker(seed){
  return 0.72 + 0.28*Math.sin(animT*11 + seed) * (Math.sin(animT*37+seed*3)>0.92?0.45:1);
}
function drawHoloRing(c,x,y,rx,ry,col,a){
  c.strokeStyle=hexA(col,a); c.lineWidth=1.2;
  c.beginPath(); c.ellipse(x,y,rx,ry,0,0,TAU); c.stroke();
}
function drawChar(c,a,x,y){
  const bob = Math.sin(animT*3.2 + a.i*1.7)*(a.busy?2.2:1.0);
  const blink = ((animT*1.7+a.i)%4.6) > 4.35;
  const look = Math.sin(animT*0.9+a.i)*0.35;
  const r = a.i===0 ? 10 : 8.5;
  const flick = holoFlicker(a.i);
  c.save(); c.translate(x, y+bob);
  // holographic body fill + wire edge
  c.globalCompositeOperation='lighter';
  shapePath(c,a.shape,r);
  c.fillStyle=hexA(a.col,.18*flick); c.fill();
  c.strokeStyle=hexA(a.col,.75*flick); c.lineWidth=1.4; c.stroke();
  shapePath(c,a.shape,r*0.72);
  c.strokeStyle=hexA('#e6fdff',.25*flick); c.lineWidth=.7; c.stroke();
  // scan bands across body
  c.save(); c.beginPath(); shapePath(c,a.shape,r); c.clip();
  for(let k=0;k<4;k++){
    const yy = -r + ((animT*40 + k*7 + a.i*5)%(r*2));
    c.fillStyle=hexA('#e6fdff',.12); c.fillRect(-r, yy, r*2, 1.4);
  }
  c.restore();
  if(a.shape==='robot'){
    c.strokeStyle=hexA(a.col,.6); c.lineWidth=1.5; c.beginPath(); c.arc(0,-1,r+2.2,Math.PI*1.1,Math.PI*1.9); c.stroke();
  }
  const ex=r*.38, ey=-r*.12, er=r*.3, bl=blink?.12:1, lx=look*er*.45;
  c.fillStyle=hexA('#e6fdff',.85*flick);
  c.beginPath(); c.ellipse(-ex,ey,er,er*bl,0,0,TAU); c.fill();
  c.beginPath(); c.ellipse(ex,ey,er,er*bl,0,0,TAU); c.fill();
  if(bl>.4){ c.fillStyle=hexA(a.col,.9); c.beginPath(); c.arc(-ex+lx,ey+1,er*.45,0,TAU); c.fill(); c.beginPath(); c.arc(ex+lx,ey+1,er*.45,0,TAU); c.fill(); }
  if(a.busy){
    const pulse=.55+.45*Math.sin(animT*6+a.i);
    c.strokeStyle=hexA(a.col,.4+pulse*.5); c.lineWidth=1.4;
    c.beginPath(); c.arc(0,0,r+5+pulse*2,0,TAU); c.stroke();
    c.beginPath(); c.arc(0,0,r+9+pulse, animT*3, animT*3+2); c.stroke();
  }
  // vertical projector beam under feet
  c.globalCompositeOperation='lighter';
  const beam = c.createLinearGradient(0,r,0,r+22);
  beam.addColorStop(0,hexA(a.col,.35*flick)); beam.addColorStop(1,hexA(a.col,0));
  c.fillStyle=beam; c.fillRect(-3,r-1,6,22);
  c.globalCompositeOperation='source-over';
  c.restore();
}

function drawDesk(c,x,y,a){
  const flick = holoFlicker(a.i*1.7);
  // floating holographic pad
  c.globalCompositeOperation='lighter';
  drawHoloRing(c,x,y+18,52,10,a.col,.2*flick);
  drawHoloRing(c,x,y+18,40,7,C.cyan,.18*flick);
  const padG=c.createRadialGradient(x,y+18,2,x,y+18,56);
  padG.addColorStop(0,hexA(a.col,.16*flick)); padG.addColorStop(1,hexA(a.col,0));
  c.fillStyle=padG; c.beginPath(); c.ellipse(x,y+18,56,12,0,0,TAU); c.fill();

  // wireframe monitor
  c.strokeStyle=hexA(C.cyan,.45*flick); c.lineWidth=1.2;
  rr(c,x-34,y-52,68,40,3); c.stroke();
  c.strokeStyle=hexA(a.col,.35*flick);
  rr(c,x-30,y-48,60,32,2); c.stroke();
  // volumetric screen glow
  const sg=c.createLinearGradient(x,y-48,x,y-16);
  sg.addColorStop(0,hexA(a.col,.14*flick)); sg.addColorStop(1,hexA(C.cyan,.04));
  c.fillStyle=sg; c.fillRect(x-29,y-47,58,30);
  // holographic code rain on screen
  const scroll = ((animT*32 + a.i*13)%48);
  for(let k=0;k<6;k++){
    const yy = y-46 + ((k*7.5 + scroll)%34);
    if(yy>y-18 || yy<y-46) continue;
    const wline = 14 + ((k*19 + a.i*7)%32);
    c.fillStyle=hexA(a.col, (a.busy?.55:.22)*flick);
    c.fillRect(x-26, yy, wline, 2);
    if(a.busy && (k+Math.floor(animT*4))%3===0){
      c.fillStyle=hexA('#e6fdff',.75*flick); c.fillRect(x-26+wline, yy, 2, 2);
    }
  }
  if(a.busy){
    const pg = (.35 + .65*((Math.sin(animT*1.4+a.i)+1)/2));
    c.fillStyle=hexA('#031018',.7); c.fillRect(x-26,y-20,52,3);
    c.fillStyle=hexA(a.col,.85*flick); c.fillRect(x-26,y-20,52*pg,3);
  }
  // holographic desk slab (wire)
  c.strokeStyle=hexA(C.cyan,.4*flick); c.lineWidth=1;
  c.beginPath(); c.moveTo(x-48,y-6); c.lineTo(x+48,y-6); c.lineTo(x+54,y+6); c.lineTo(x-54,y+6); c.closePath(); c.stroke();
  c.fillStyle=hexA(C.cyan,.06*flick); c.fill();
  // neon edge highlight
  c.strokeStyle=hexA('#e6fdff',.35*flick); c.beginPath(); c.moveTo(x-48,y-6); c.lineTo(x+48,y-6); c.stroke();
  // keyboard hologram
  c.strokeStyle=hexA(a.col,(a.busy?.55:.25)*flick);
  rr(c,x-16,y-1,32,5,1); c.stroke();
  if(a.busy){
    for(let k=0;k<6;k++){
      c.fillStyle=hexA(a.col,((Math.sin(animT*14+k+a.i)+1)*.2)*flick);
      c.fillRect(x-14+k*5, y, 3, 3);
    }
  }
  // projector pillar
  c.strokeStyle=hexA(C.cyan,.3*flick);
  c.beginPath(); c.moveTo(x-2,y+6); c.lineTo(x-6,y+18); c.moveTo(x+2,y+6); c.lineTo(x+6,y+18); c.stroke();
  c.globalCompositeOperation='source-over';

  drawChar(c,a,x,y-12);

  c.fillStyle=hexA(a.col,.85*flick); c.font=\`800 10px \${MONO}\`; c.textAlign='center';
  c.fillText(a.k, x, y+36);
  c.fillStyle=hexA('#8b93a7',.7); c.font=\`700 8px \${MONO}\`;
  c.fillText(a.zh, x, y+48);
  c.textAlign='left';
}

/* ===== 3D 全息火箭网格（一次构建，每帧旋转投影） ===== */
const ROCKET_3D = (() => {
  const verts = [];
  const faces = []; // {i:[a,b,c(,d)], kind:'nose'|'body'|'fin'|'engine'|'ring'}
  const edges = [];
  const add = (x,y,z) => (verts.push([x,y,z]), verts.length-1);
  const ring = (y, r, n=12) => {
    const ids=[];
    for(let i=0;i<n;i++){
      const a = i/n*TAU;
      ids.push(add(Math.cos(a)*r, y, Math.sin(a)*r));
    }
    return ids;
  };
  // nose tip + stacked cones
  const tip = add(0, -78, 0);
  const noseBands = [
    ring(-62, 6), ring(-48, 12), ring(-34, 17)
  ];
  for(let i=0;i<12;i++){
    faces.push({i:[tip, noseBands[0][i], noseBands[0][(i+1)%12]], kind:'nose'});
  }
  for(let b=0;b<noseBands.length-1;b++){
    const A=noseBands[b], B=noseBands[b+1];
    for(let i=0;i<12;i++){
      const j=(i+1)%12;
      faces.push({i:[A[i], B[i], B[j], A[j]], kind:'nose'});
      edges.push([A[i],B[i]], [A[i],A[j]]);
    }
  }
  // body cylinders
  const bodyBands = [
    ring(-34, 17), ring(-18, 18), ring(-2, 18.5), ring(14, 18), ring(30, 17.5), ring(44, 16)
  ];
  for(let b=0;b<bodyBands.length-1;b++){
    const A=bodyBands[b], B=bodyBands[b+1];
    for(let i=0;i<12;i++){
      const j=(i+1)%12;
      faces.push({i:[A[i], B[i], B[j], A[j]], kind: b===1||b===2 ? 'cockpit' : 'body'});
      edges.push([A[i],B[i]], [A[i],A[j]]);
    }
  }
  // structural rings (extra edge loops)
  bodyBands.forEach(R => { for(let i=0;i<12;i++) edges.push([R[i], R[(i+1)%12]]); });
  noseBands.forEach(R => { for(let i=0;i<12;i++) edges.push([R[i], R[(i+1)%12]]); });
  for(let i=0;i<12;i++) edges.push([tip, noseBands[0][i]]);

  // 4 fins
  for(let f=0;f<4;f++){
    const a=f*TAU/4;
    const cx=Math.cos(a), cz=Math.sin(a);
    const root1 = add(cx*16, 8, cz*16);
    const root2 = add(cx*16, 42, cz*16);
    const tipF = add(cx*42, 48, cz*42);
    const tip2 = add(cx*38, 30, cz*38);
    faces.push({i:[root1, tip2, tipF, root2], kind:'fin'});
    edges.push([root1,tip2],[tip2,tipF],[tipF,root2],[root2,root1],[root1,root2]);
  }

  const ringLocal = (y,r,n,ox,oz) => {
    const ids=[];
    for(let i=0;i<n;i++){
      const a=i/n*TAU;
      ids.push(add(ox+Math.cos(a)*r, y, oz+Math.sin(a)*r));
    }
    return ids;
  };
  // 3 engine bells (bottom)
  for(let e=0;e<3;e++){
    const a = -Math.PI/2 + e*TAU/3;
    const ex=Math.cos(a)*7, ez=Math.sin(a)*7;
    const top = ringLocal(44, 4.2, 8, ex, ez);
    const bot = ringLocal(58, 6.2, 8, ex, ez);
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      faces.push({i:[top[i], bot[i], bot[j], top[j]], kind:'engine'});
      edges.push([top[i],bot[i]], [bot[i],bot[j]], [top[i],top[j]]);
    }
  }

  // antenna
  const antBase = add(0, -78, 0);
  const antTip = add(0, -92, 0);
  edges.push([antBase, antTip]);

  return {verts, faces, edges};
})();

function drawHoloRocket(c, x, y){
  const flick = holoFlicker(9.2);
  const hover = Math.sin(animT*2.0)*4;
  const yaw = animT * 0.95;
  const pitch = 0.32 + Math.sin(animT*0.7)*0.04; // 略俯视
  const roll = Math.sin(animT*0.5)*0.06;
  const scale = 1.05;
  const FOV = 280;

  c.save(); c.translate(x, y+hover);

  // --- projector pedestal ---
  c.globalCompositeOperation='lighter';
  for(let i=0;i<5;i++){
    const pulse=1+0.08*Math.sin(animT*2.8+i);
    drawHoloRing(c, 0, 96, 26+i*11, 6+i*2.2, C.cyan, (0.42-i*0.06)*flick*pulse);
  }
  const baseG=c.createRadialGradient(0,96,2,0,96,90);
  baseG.addColorStop(0,hexA('#7ef9ff',.4*flick));
  baseG.addColorStop(.4,hexA(C.cyan,.14*flick));
  baseG.addColorStop(1,hexA(C.cyan,0));
  c.fillStyle=baseG; c.beginPath(); c.ellipse(0,96,90,20,0,0,TAU); c.fill();

  // volumetric beam
  c.beginPath();
  c.moveTo(-10,96); c.lineTo(-36,-100); c.lineTo(36,-100); c.lineTo(10,96);
  c.closePath();
  const beam=c.createLinearGradient(0,-100,0,96);
  beam.addColorStop(0,hexA(C.cyan,0));
  beam.addColorStop(.35,hexA(C.cyan,.07*flick));
  beam.addColorStop(1,hexA('#7ef9ff',.2*flick));
  c.fillStyle=beam; c.fill();

  // rotating cage
  for(let i=0;i<10;i++){
    const a=yaw*1.2+i*TAU/10;
    c.strokeStyle=hexA(C.cyan,(.12+(i%2)*.08)*flick); c.lineWidth=.9;
    c.beginPath();
    c.moveTo(Math.cos(a)*40, 92);
    c.bezierCurveTo(Math.cos(a)*28, 30, Math.cos(a+0.15)*18, -20, Math.cos(a)*10, -95);
    c.stroke();
  }

  // --- 3D project ---
  const cyA=Math.cos(yaw), syA=Math.sin(yaw);
  const cp=Math.cos(pitch), sp=Math.sin(pitch);
  const cr=Math.cos(roll), sr=Math.sin(roll);
  const projected = ROCKET_3D.verts.map(([vx,vy,vz]) => {
    // yaw
    let x1 = vx*cyA + vz*syA;
    let z1 = -vx*syA + vz*cyA;
    let y1 = vy;
    // pitch
    let y2 = y1*cp - z1*sp;
    let z2 = y1*sp + z1*cp;
    let x2 = x1;
    // roll
    let x3 = x2*cr - y2*sr;
    let y3 = x2*sr + y2*cr;
    let z3 = z2;
    // perspective
    const depth = FOV / (FOV + z3 + 60);
    return {
      x: x3 * scale * depth,
      y: y3 * scale * depth,
      z: z3,
      d: depth
    };
  });

  const light = [0.45, -0.3, 0.85]; // view-ish light
  const ln = Math.hypot(light[0],light[1],light[2])||1;
  light[0]/=ln; light[1]/=ln; light[2]/=ln;

  // faces sorted back-to-front
  const faceDraw = ROCKET_3D.faces.map((f,idx) => {
    const pts = f.i.map(i => projected[i]);
    const zAvg = pts.reduce((s,p)=>s+p.z,0)/pts.length;
    // normal from first triangle in model space (approx using projected for lighting after rotate)
    const a=ROCKET_3D.verts[f.i[0]], b=ROCKET_3D.verts[f.i[1]], cc=ROCKET_3D.verts[f.i[2]];
    // rotate normal similarly (use unprojected edges then rotate)
    let ux=b[0]-a[0], uy=b[1]-a[1], uz=b[2]-a[2];
    let vx=cc[0]-a[0], vy=cc[1]-a[1], vz=cc[2]-a[2];
    let nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx;
    // rotate normal by yaw/pitch
    let nx1=nx*cyA+nz*syA, nz1=-nx*syA+nz*cyA, ny1=ny;
    let ny2=ny1*cp-nz1*sp, nz2=ny1*sp+nz1*cp, nx2=nx1;
    const nn=Math.hypot(nx2,ny2,nz2)||1;
    nx2/=nn; ny2/=nn; nz2/=nn;
    const ndot = nx2*light[0]+ny2*light[1]+nz2*light[2];
    return {f, pts, zAvg, ndot, idx};
  }).sort((a,b)=>a.zAvg-b.zAvg);

  // fill faces
  faceDraw.forEach(({f, pts, ndot}) => {
    if(ndot < -0.15 && f.kind!=='fin') return; // backface-ish cull soft
    const lit = clamp(0.2 + Math.max(0, ndot)*0.8, 0, 1);
    let col = C.cyan, alpha = 0.08 + lit*0.16;
    if(f.kind==='nose'){ col='#b8fbff'; alpha=0.12+lit*0.22; }
    if(f.kind==='cockpit'){ col='#7ef9ff'; alpha=0.18+lit*0.28; }
    if(f.kind==='fin'){ col=C.cyan; alpha=0.1+lit*0.18; }
    if(f.kind==='engine'){ col=C.good; alpha=0.12+lit*0.2; }
    c.beginPath();
    pts.forEach((p,i)=>{ i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y); });
    c.closePath();
    c.fillStyle=hexA(col, alpha*flick); c.fill();
    c.strokeStyle=hexA('#e6fdff', (0.18+lit*0.35)*flick); c.lineWidth=0.7; c.stroke();
  });

  // glowing wireframe edges (depth faded)
  const drawn = new Set();
  ROCKET_3D.edges.forEach(([ia,ib]) => {
    const key = ia<ib ? ia+','+ib : ib+','+ia;
    if(drawn.has(key)) return; drawn.add(key);
    const a=projected[ia], b=projected[ib];
    const zd = clamp(1 - ((a.z+b.z)*0.5 + 40)/140, 0.15, 1);
    c.beginPath(); c.moveTo(a.x,a.y); c.lineTo(b.x,b.y);
    c.strokeStyle=hexA('#e6fdff', 0.22*zd*flick); c.lineWidth=1; c.stroke();
    c.strokeStyle=hexA(C.cyan, 0.55*zd*flick); c.lineWidth=0.6; c.stroke();
  });

  // longitudinal ridge highlights (bright silhouette seams)
  c.lineWidth=1.4;
  for(let k=0;k<4;k++){
    const a=yaw + k*Math.PI/2;
    // fake ridge along body using projected ring points near that angle
  }

  // engine plume in 3D-ish screen space under engines
  for(let e=0;e<3;e++){
    const a = -Math.PI/2 + e*TAU/3 + yaw;
    const ex = Math.cos(a)*9 * scale;
    for(let i=0;i<7;i++){
      const t=(animT*4.2+e*0.3+i*0.2)%1;
      const py = 58*scale + t*50;
      const pw = (1-t)*(9-i*0.7);
      c.beginPath(); c.ellipse(ex+Math.sin(animT*9+i)*2, py, pw*0.7, pw*1.5, 0,0,TAU);
      c.fillStyle=hexA(i%2? '#7ef9ff':C.good, (1-t)*.5*flick); c.fill();
    }
  }

  // orbiting data voxels
  for(let i=0;i<20;i++){
    const a=animT*1.3+i*0.32;
    const rr=30+((i*17)%36);
    const px=Math.cos(a)*rr*0.55, py=-8+Math.sin(a*1.35)*62;
    c.fillStyle=hexA('#e6fdff',(.2+.45*Math.sin(animT*5+i))*flick);
    c.fillRect(px,py,2.2,2.2);
  }

  // holographic scan plane slicing the model
  {
    const sy = -90 + ((animT*55)%190);
    c.fillStyle=hexA('#ffffff',.14*flick);
    c.beginPath(); c.ellipse(0, sy, 38, 7, 0, 0, TAU); c.fill();
    c.strokeStyle=hexA('#7ef9ff',.45*flick); c.lineWidth=1; c.stroke();
    c.fillStyle=hexA(C.cyan,.06*flick); c.fillRect(-42, sy-10, 84, 10);
  }

  // HUD brackets
  c.strokeStyle=hexA('#e6fdff',.75*flick); c.lineWidth=1.2;
  // right panel
  c.strokeRect(48,-55,72,52);
  c.beginPath(); c.moveTo(28,-28); c.lineTo(48,-28); c.stroke();
  c.fillStyle=hexA('#ffffff',.95*flick); c.font=\`800 10px \${MONO}\`;
  c.fillText('HULL MESH', 54, -38);
  c.fillStyle=hexA(C.good,.9*flick); c.font=\`700 9px \${MONO}\`;
  c.fillText('3D LOCK', 54, -24);
  c.fillStyle=hexA(C.cyan,.85*flick);
  c.fillText('YAW '+(yaw%(TAU)).toFixed(2), 54, -10);
  c.fillText('FOV '+FOV, 54, 4);
  // left panel
  c.strokeRect(-120,-30,66,58);
  c.beginPath(); c.moveTo(-54,-2); c.lineTo(-30,-2); c.stroke();
  c.fillStyle=hexA('#e6fdff',.88*flick); c.font=\`700 8px \${MONO}\`;
  c.fillText('VERTICES', -114, -14);
  c.fillText(String(ROCKET_3D.verts.length), -114, 0);
  c.fillText('FACES '+ROCKET_3D.faces.length, -114, 14);
  c.fillText('STABLE', -114, 28);

  // corner ticks around model
  [[-50,-95],[50,-95],[-50,70],[50,70]].forEach(([cx,cy],i)=>{
    const sx=cx<0?1:-1, sy=cy<0?1:-1;
    c.beginPath(); c.moveTo(cx,cy+sy*12); c.lineTo(cx,cy); c.lineTo(cx+sx*12,cy);
    c.strokeStyle=hexA(C.cyan,.55*flick); c.stroke();
  });

  c.fillStyle=hexA('#e6fdff',.95*flick); c.font=\`900 13px \${DISP}\`; c.textAlign='center';
  c.fillText('TOP AGENT', 0, 122);
  c.fillStyle=hexA(C.cyan,.85*flick); c.font=\`700 8px \${MONO}\`;
  c.fillText('HOLO 3D PROJECTOR // MESH OK', 0, 136);
  c.textAlign='left';
  c.globalCompositeOperation='source-over';
  c.restore();
}

function spawnAmbient(dt){
  ambientAcc -= dt;
  if(ambientAcc>0) return;
  // 更密的飞线发射节奏
  ambientAcc = state.inFlight>0 ? rnd(.08,.22) : rnd(.22,.55);
  const busy = agents.filter(a=>a.busy && a.i<13);
  const pool = busy.length ? busy : agents.filter(a=>a.i>0 && a.i<13);
  const burst = state.inFlight>0 ? 2+((Math.random()*3)|0) : 1+((Math.random()*2)|0);
  for(let n=0;n<burst;n++){
    if(pool.length<2){
      const a=pick(desks), b=pick(desks);
      if(a.i!==b.i) shootPacket(a.i,b.i,agents[a.i].col);
    } else {
      const from=pick(pool), to=pick(pool);
      if(from.i!==to.i) shootPacket(from.i,to.i,from.col);
      else {
        const other=pick(desks);
        if(other.i!==from.i) shootPacket(from.i,other.i,from.col);
      }
    }
  }
  // 忙时再补几条跨排飞线
  if(Math.random() < (state.inFlight>0?.55:.25)){
    const top=desks.filter(d=>d.y<320), bot=desks.filter(d=>d.y>=320);
    if(top.length && bot.length){
      const a=pick(top), b=pick(bot);
      shootPacket(a.i,b.i,agents[a.i].col);
      if(Math.random()<.5) shootPacket(b.i,a.i,agents[b.i].col);
    }
  }
  desks.forEach(d=>{
    const a=agents[d.i];
    if(!a.busy && Math.random()>.2) return;
    sparks.push({x:d.x+rnd(-20,20), y:d.y-40+rnd(-10,6), vx:rnd(-18,18), vy:rnd(-40,-10), life:rnd(.4,.9), age:0, col:a.col});
  });
}

function drawStage(dt){
  const canvas=$('#sc');
  const dpr=Math.min(2,devicePixelRatio||1);
  const w=canvas.clientWidth, h=canvas.clientHeight;
  if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){ canvas.width=Math.floor(w*dpr); canvas.height=Math.floor(h*dpr); }
  const c=canvas.getContext('2d');
  c.setTransform(dpr,0,0,dpr,0,0);
  c.clearRect(0,0,w,h);
  const sx=w/SW, sy=h/SH; c.scale(sx,sy);

  spawnAmbient(dt);

  // holographic chamber backdrop
  const roomG=c.createLinearGradient(0,0,0,SH);
  roomG.addColorStop(0,'#050914'); roomG.addColorStop(.35,'#07101c'); roomG.addColorStop(1,'#03060d');
  c.fillStyle=roomG; c.fillRect(0,0,SW,SH);

  // back wall hologrid
  c.strokeStyle=hexA(C.cyan,.05);
  for(let x=0;x<SW;x+=36){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,168); c.stroke(); }
  for(let y=0;y<168;y+=28){ c.beginPath(); c.moveTo(0,y); c.lineTo(SW,y); c.stroke(); }
  // perspective floor grid
  c.save();
  c.beginPath(); c.moveTo(0,168); c.lineTo(SW,168); c.lineTo(SW,SH); c.lineTo(0,SH); c.closePath(); c.clip();
  const vanishX=SW*0.48, vanishY=140;
  c.strokeStyle=hexA(C.cyan,.1);
  for(let i=-18;i<=18;i++){
    c.beginPath(); c.moveTo(vanishX,vanishY); c.lineTo(vanishX+i*90, SH+40); c.stroke();
  }
  for(let k=0;k<14;k++){
    const t=k/14;
    const y=168 + Math.pow(t,1.35)*(SH-168);
    const wSpread = 80 + t*900;
    c.globalAlpha=.08+t*.12;
    c.beginPath(); c.moveTo(vanishX-wSpread,y); c.lineTo(vanishX+wSpread,y); c.stroke();
  }
  c.globalAlpha=1;
  // sweeping floor light
  const sweepY = 180 + ((animT*55)%(SH-180));
  const fg=c.createLinearGradient(0,sweepY-30,0,sweepY+30);
  fg.addColorStop(0,hexA(C.cyan,0)); fg.addColorStop(.5,hexA(C.cyan,.08)); fg.addColorStop(1,hexA(C.cyan,0));
  c.fillStyle=fg; c.fillRect(0,sweepY-30,SW,60);
  c.restore();

  // floating dust motes
  c.globalCompositeOperation='lighter';
  for(let i=0;i<40;i++){
    const px=(Math.sin(i*12.1)+1)*0.5*SW;
    const py=((animT*12 + i*37)%SH);
    c.fillStyle=hexA(C.cyan,.08+((i%5)*.03));
    c.fillRect(px,py,1.5,1.5);
  }
  c.globalCompositeOperation='source-over';

  // wall holographic panel
  c.globalCompositeOperation='lighter';
  rr(c,380,18,430,128,4);
  c.strokeStyle=hexA(C.cyan,.45); c.lineWidth=1.4; c.stroke();
  c.fillStyle=hexA(C.cyan,.05); c.fill();
  // corner brackets
  [[380,18],[810,18],[380,146],[810,146]].forEach(([bx,by],i)=>{
    const sx=i%2? -1:1, sy=i>1? -1:1;
    c.beginPath(); c.moveTo(bx+sx*18,by); c.lineTo(bx,by); c.lineTo(bx,by+sy*14);
    c.strokeStyle=hexA('#e6fdff',.7); c.lineWidth=1.6; c.stroke();
  });
  const bins = state.bins;
  bins.forEach((b,i)=>{
    const target=4+b*70;
    const bh = target * (0.85 + 0.15*Math.sin(animT*4 + i));
    c.fillStyle=hexA(C.cyan,.25+b*.4);
    c.fillRect(404+i*18, 126-bh, 11, bh);
    c.fillStyle=hexA('#e6fdff',.45);
    c.fillRect(404+i*18, 126-bh, 11, 2);
  });
  c.fillStyle=hexA('#8b93a7',.85); c.font=\`700 10px \${MONO}\`; c.fillText('PIPELINE LOAD', 404, 40);
  c.fillStyle=hexA(C.cyan,.95); c.font=\`800 16px \${DISP}\`; c.fillText(state.liveLabel, 545, 42);
  // ticker
  c.fillStyle=hexA('#031018',.65); c.fillRect(396,118,400,18);
  c.save(); c.beginPath(); c.rect(396,118,400,18); c.clip();
  const ticker = '  FELIX HOLO · '+state.liveLabel+' · tasks '+state.total+' · processed '+(state.snap?.processedMessages||0)+' · fail '+state.failN+' · in-flight '+state.inFlight+' · ';
  c.fillStyle=hexA(C.cyan,.9); c.font=\`700 10px \${MONO}\`;
  const tw=c.measureText(ticker).width;
  c.fillText(ticker+ticker, 396 - ((animT*55)%tw), 131);
  c.restore();
  c.globalCompositeOperation='source-over';

  // holographic side totems
  [[300,22],[900,22]].forEach(([bx,by],i)=>{
    const on=.5+.5*Math.sin(animT*2.5+i);
    c.globalCompositeOperation='lighter';
    c.strokeStyle=hexA(C.cyan,.4+on*.4); c.lineWidth=1.2;
    c.beginPath(); c.moveTo(bx,by); c.lineTo(bx+32,by); c.lineTo(bx+32,by+92); c.lineTo(bx+16,by+80); c.lineTo(bx,by+92); c.closePath(); c.stroke();
    c.fillStyle=hexA(C.cyan,.05+on*.06); c.fill();
    c.beginPath(); c.arc(bx+16,by+38,5+on*2,0,TAU); c.fillStyle=hexA(C.cyan,.5+on*.4); c.fill();
    c.globalCompositeOperation='source-over';
  });

  // left holo radar
  c.save(); c.translate(70,110);
  c.globalCompositeOperation='lighter';
  c.strokeStyle=hexA(C.good,.4); c.strokeRect(-48,-48,96,96);
  [[-48,-48],[48,-48],[-48,48],[48,48]].forEach(([cx,cy])=>{
    c.beginPath(); c.moveTo(cx,cy+(cy<0?14:-14)); c.lineTo(cx,cy); c.lineTo(cx+(cx<0?14:-14),cy); c.stroke();
  });
  c.strokeStyle=hexA(C.good,.25); c.beginPath(); c.arc(0,0,34,0,TAU); c.stroke();
  c.beginPath(); c.arc(0,0,20,0,TAU); c.stroke();
  const sweep = animT*1.8;
  c.fillStyle=hexA(C.good,.12);
  c.beginPath(); c.moveTo(0,0); c.arc(0,0,34,sweep,sweep+0.75); c.closePath(); c.fill();
  c.strokeStyle=C.good; c.beginPath(); c.moveTo(0,0); c.lineTo(Math.cos(sweep)*34, Math.sin(sweep)*34); c.stroke();
  for(let k=0;k<6;k++){
    const a=animT*.7+k*1.1, rr2=10+(k*6)%28;
    c.fillStyle=hexA(C.good,.55); c.beginPath(); c.arc(Math.cos(a)*rr2, Math.sin(a)*rr2, 2,0,TAU); c.fill();
  }
  c.globalCompositeOperation='source-over';
  c.restore();

  // KB hologram slab
  c.globalCompositeOperation='lighter';
  c.strokeStyle=hexA(C.cyan,.4); c.strokeRect(28,300,112,52);
  c.fillStyle=hexA(C.cyan,.05); c.fillRect(28,300,112,52);
  c.fillStyle=hexA('#9ad7ff',.8); c.font=\`700 9px \${MONO}\`; c.fillText('KB · 知识库', 40, 322);
  c.fillStyle=hexA(C.cyan,.55+((Math.sin(animT*3)+1)*.2)); c.fillRect(40,338, ((animT*50)%78), 3);
  // reject holo
  c.strokeStyle=hexA(C.bad,.45); c.strokeRect(34,420,76,64);
  c.fillStyle=hexA(C.bad,.06); c.fillRect(34,420,76,64);
  c.fillStyle=hexA('#ffb0b8',.85); c.font=\`800 8px \${MONO}\`; c.textAlign='center'; c.fillText('REJECTS', 72, 442);
  c.fillStyle=hexA(C.bad,.95); c.font=\`900 18px \${DISP}\`; c.fillText(String(state.failN), 72, 468); c.textAlign='left';
  c.globalCompositeOperation='source-over';

  // chief plaque
  c.fillStyle=hexA(C.sticky,.85); c.font=\`700 9px \${MONO}\`; c.textAlign='center';
  c.fillText('HEAD OF THE FLOOR · 总调度台', 1185, 210); c.textAlign='left';

  // holographic clock
  const cx0=1260, cy0=72, now=new Date();
  c.globalCompositeOperation='lighter';
  c.strokeStyle=hexA(C.cyan,.55); c.lineWidth=1.4; c.beginPath(); c.arc(cx0,cy0,30,0,TAU); c.stroke();
  c.beginPath(); c.arc(cx0,cy0,24,0,TAU); c.strokeStyle=hexA(C.cyan,.2); c.stroke();
  const sec=now.getSeconds()+now.getMilliseconds()/1000, min=now.getMinutes()+sec/60, hr=(now.getHours()%12)+min/60;
  c.strokeStyle=hexA('#e6fdff',.9); c.lineWidth=2;
  c.beginPath(); c.moveTo(cx0,cy0); c.lineTo(cx0+Math.cos(hr/12*TAU-Math.PI/2)*13, cy0+Math.sin(hr/12*TAU-Math.PI/2)*13); c.stroke();
  c.beginPath(); c.moveTo(cx0,cy0); c.lineTo(cx0+Math.cos(min/60*TAU-Math.PI/2)*19, cy0+Math.sin(min/60*TAU-Math.PI/2)*19); c.stroke();
  c.strokeStyle=hexA(C.bad,.9); c.lineWidth=1;
  c.beginPath(); c.moveTo(cx0,cy0); c.lineTo(cx0+Math.cos(sec/60*TAU-Math.PI/2)*22, cy0+Math.sin(sec/60*TAU-Math.PI/2)*22); c.stroke();
  c.globalCompositeOperation='source-over';

  // holo lounge (sofa → floating benches)
  c.globalCompositeOperation='lighter';
  for(let k=0;k<3;k++){
    drawHoloRing(c, 570+k*58, 505, 24, 7, C.cyan, .2);
    c.strokeStyle=hexA(C.cyan,.35); c.strokeRect(548+k*56, 492, 50, 16);
  }
  c.globalCompositeOperation='source-over';

  // holographic flora
  [[170,470],[1290,470]].forEach(([px,py],i)=>{
    const sway=Math.sin(animT*1.5+i)*.15;
    c.globalCompositeOperation='lighter';
    drawHoloRing(c,px,py+8,14,4,C.good,.25);
    for(const a of [-.9,-.35,.35,.9]){
      c.save(); c.translate(px,py); c.rotate(a*.55+sway);
      c.strokeStyle=hexA(C.good,.55); c.beginPath(); c.ellipse(0,-18,4,14,0,0,TAU); c.stroke();
      c.restore();
    }
    c.globalCompositeOperation='source-over';
  });

  // advanced holographic rocket
  drawHoloRocket(c, 1165, 300);

  // data links
  c.globalCompositeOperation='lighter';
  for(let i=0;i<desks.length-1;i++){
    const a=agents[desks[i].i], b=agents[desks[i+1].i];
    if(!(a.busy||b.busy)) continue;
    const x0=desks[i].x, y0=desks[i].y-22, x1=desks[i+1].x, y1=desks[i+1].y-22;
    const grad=c.createLinearGradient(x0,y0,x1,y1);
    grad.addColorStop(0,hexA(a.col,0)); grad.addColorStop(.5,hexA(a.col,.35)); grad.addColorStop(1,hexA(b.col,0));
    c.strokeStyle=grad; c.lineWidth=2;
    c.beginPath(); c.moveTo(x0,y0); c.quadraticCurveTo((x0+x1)/2,(y0+y1)/2-34,x1,y1); c.stroke();
  }
  c.globalCompositeOperation='source-over';

  desks.forEach(d => drawDesk(c,d.x,d.y,agents[d.i]));

  // holo speech tags
  desks.forEach(d=>{
    const a=agents[d.i];
    if(!a.say && !a.busy) return;
    const text = a.say || (a.busy?'working…':'');
    if(!text) return;
    c.font=\`700 9px \${MONO}\`;
    const bw=Math.min(110, c.measureText(text).width+14), bh=16;
    const bx=d.x-bw/2, by=d.y-84 + Math.sin(animT*2.5+a.i)*2;
    c.globalCompositeOperation='lighter';
    rr(c,bx,by,bw,bh,3); c.strokeStyle=hexA(a.col,.75); c.stroke();
    c.fillStyle=hexA(a.col,.1); c.fill();
    c.fillStyle=hexA('#e6fdff',.9); c.fillText(text.slice(0,14), bx+7, by+11);
    c.globalCompositeOperation='source-over';
  });

  // 飞线：贝塞尔光带 + 头部光点
  c.globalCompositeOperation='lighter';
  c.lineCap='round'; c.lineJoin='round';
  for(let i=packets.length-1;i>=0;i--){
    const p=packets[i]; p.t+=dt/p.dur;
    if(p.t>=1){ packets.splice(i,1); continue; }
    const headT = ease(clamp(p.t,0,1));
    const tailT = ease(clamp(p.t - p.trail, 0, 1));
    const pt = (u) => {
      const uu = clamp(u,0,1), o=1-uu;
      return {
        x: o*o*o*p.x0 + 3*o*o*uu*p.cx1 + 3*o*uu*uu*p.cx2 + uu*uu*uu*p.x1,
        y: o*o*o*p.y0 + 3*o*o*uu*p.cy1 + 3*o*uu*uu*p.cy2 + uu*uu*uu*p.y1
      };
    };
    // 外层柔光带
    c.beginPath();
    const steps = 18;
    for(let s=0;s<=steps;s++){
      const u = lerp(tailT, headT, s/steps);
      const q = pt(u);
      s ? c.lineTo(q.x,q.y) : c.moveTo(q.x,q.y);
    }
    c.strokeStyle=hexA(p.col,.16); c.lineWidth=p.w*3.2; c.stroke();
    // 主飞线
    c.beginPath();
    for(let s=0;s<=steps;s++){
      const u = lerp(tailT, headT, s/steps);
      const q = pt(u);
      s ? c.lineTo(q.x,q.y) : c.moveTo(q.x,q.y);
    }
    c.strokeStyle=hexA(p.col,.75); c.lineWidth=p.w; c.stroke();
    // 亮芯
    c.beginPath();
    for(let s=0;s<=steps;s++){
      const u = lerp(Math.max(tailT, headT-0.18), headT, s/steps);
      const q = pt(u);
      s ? c.lineTo(q.x,q.y) : c.moveTo(q.x,q.y);
    }
    c.strokeStyle=hexA('#e6fdff',.85); c.lineWidth=Math.max(1.2, p.w*0.45); c.stroke();
    // 箭头头部
    const h = pt(headT), h2 = pt(Math.max(0, headT-0.04));
    const ang = Math.atan2(h.y-h2.y, h.x-h2.x);
    c.beginPath(); c.arc(h.x,h.y,2.6+p.w*0.4,0,TAU); c.fillStyle='#fff'; c.fill();
    c.beginPath();
    c.moveTo(h.x+Math.cos(ang)*7, h.y+Math.sin(ang)*7);
    c.lineTo(h.x+Math.cos(ang+2.5)*5, h.y+Math.sin(ang+2.5)*5);
    c.lineTo(h.x+Math.cos(ang-2.5)*5, h.y+Math.sin(ang-2.5)*5);
    c.closePath(); c.fillStyle=hexA(p.col,.95); c.fill();
  }
  c.globalCompositeOperation='source-over';

  // sparks
  for(let i=sparks.length-1;i>=0;i--){
    const s=sparks[i]; s.age+=dt; if(s.age>s.life){ sparks.splice(i,1); continue; }
    s.x+=s.vx*dt; s.y+=s.vy*dt; s.vy+=60*dt;
    const a=1-s.age/s.life;
    c.globalCompositeOperation='lighter';
    c.fillStyle=hexA(s.col,a); c.fillRect(s.x,s.y,2.2,2.2);
    c.globalCompositeOperation='source-over';
  }

  // global scanline overlay
  c.fillStyle=hexA('#031018',.08);
  for(let y=((animT*70)|0)%4; y<SH; y+=4) c.fillRect(0,y,SW,1);
}

function shootPacket(fromI,toI,col){
  const a=deskAt(fromI), b=deskAt(toI);
  if(a.i===b.i) return;
  const x0=a.x, y0=a.y-22, x1=b.x, y1=b.y-22;
  const midX=(x0+x1)/2, midY=(y0+y1)/2;
  const dx=x1-x0, dy=y1-y0, dist=Math.hypot(dx,dy)||1;
  // 垂直偏移做弧高，左右随机，形成交叉飞线
  const nx=-dy/dist, ny=dx/dist;
  const arc = (28+dist*0.18) * (Math.random()<.5?-1:1) * rnd(.7,1.35);
  const pull = rnd(.28,.45);
  packets.push({
    x0,y0,x1,y1,
    cx1: x0 + dx*pull + nx*arc,
    cy1: y0 + dy*pull + ny*arc,
    cx2: x1 - dx*pull + nx*arc*0.85,
    cy2: y1 - dy*pull + ny*arc*0.85,
    t:0,
    dur: rnd(.45,.85),
    trail: rnd(.22,.42),
    w: rnd(1.6,3.2),
    col: col || C.cyan
  });
  // 偶发伴线
  if(Math.random()<.4 && packets.length<56){
    const arc2 = arc * -0.55;
    packets.push({
      x0,y0,x1,y1,
      cx1: x0 + dx*pull + nx*arc2,
      cy1: y0 + dy*pull + ny*arc2,
      cx2: x1 - dx*pull + nx*arc2*0.8,
      cy2: y1 - dy*pull + ny*arc2*0.8,
      t:0, dur: rnd(.5,.95), trail: rnd(.2,.38), w: rnd(1.1,2.0),
      col: col || C.cyan
    });
  }
  if(packets.length>64) packets.splice(0, packets.length-64);
}

/* ===== flywheel ===== */
let FLYBITS = ['ingest(msg)','filter.keywords','route(chatId)','cursor.analyze','plan.needFix','fix.worktree','git.commit','glab.mr','notify.feishu','markProcessed'];
function setFlyBits(status){
  FLYBITS = STATUS_BITS[status] || STATUS_BITS.scanning;
}
const flyHubs = [
  {label:'W01', zh:'告警修复', col:'#ff4458', x:0.18, y:0.32},
  {label:'W02', zh:'仅分析', col:'#ffd23f', x:0.28, y:0.52},
  {label:'W03', zh:'失败回收', col:'#ff7b54', x:0.16, y:0.72}
];
let wheelRot=0, spinVel=.25, kickAcc=0;
const flyPulses=[]; const flyShots=[]; const flyBlocks=[];
(function seedFly(){
  for(let i=0;i<18;i++){
    flyBlocks.push({
      th: rnd(0,TAU), ind: (i%4),
      lines: [pick(FLYBITS), pick(FLYBITS), String((Math.random()*900|0)+100)],
      seed: (Math.random()*1e5)|0
    });
  }
  for(let i=0;i<16;i++){
    flyPulses.push({hub:(i%3), u:Math.random(), v:.35+Math.random()*.5});
  }
})();
function kickFly(){
  spinVel = Math.min(2.2, spinVel + 0.35);
  const th=rnd(-1.1,1.1);
  flyShots.push({th, p:0, v:1.1+Math.random()*.6, len:40+Math.random()*30, col: Math.random()>.3?C.cyan:C.good});
}
function drawFly(dt){
  const canvas=$('#flyCv');
  const dpr=Math.min(2,devicePixelRatio||1);
  const w=canvas.clientWidth, h=canvas.clientHeight;
  if(!w||!h) return;
  if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){ canvas.width=Math.floor(w*dpr); canvas.height=Math.floor(h*dpr); }
  const c=canvas.getContext('2d');
  c.setTransform(dpr,0,0,dpr,0,0);
  c.clearRect(0,0,w,h);

  const target = .12 + .18*clamp(state.inFlight/3,.2,2.5) + .08*clamp(state.passN/20,0,1);
  spinVel += (target - spinVel) * Math.min(1, dt*.7);
  wheelRot += spinVel * dt;
  kickAcc -= dt;
  if(kickAcc<=0){ kickAcc = state.inFlight>0 ? rnd(.8,1.6) : rnd(2.5,4.5); kickFly(); }

  const cx=w*0.64, cy=h*0.40, R2=Math.min(w,h)*0.34, R1=R2*0.58;
  c.fillStyle='#121722'; c.fillRect(0,0,w,h);

  // background grid
  c.strokeStyle='rgba(69,230,245,.04)';
  for(let x=0;x<w;x+=24){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,h); c.stroke(); }
  for(let y=0;y<h;y+=24){ c.beginPath(); c.moveTo(0,y); c.lineTo(w,y); c.stroke(); }

  // inflow threads + pulses
  flyHubs.forEach((hub,hi)=>{
    const hx=hub.x*w, hy=hub.y*h;
    for(let i=0;i<5;i++){
      const y0 = hy - 30 + i*14;
      c.strokeStyle=hexA(hub.col,.12);
      c.beginPath(); c.moveTo(8,y0); c.bezierCurveTo(hx*.6,y0, hx, hy, cx-R2*.85, cy-20+i*10); c.stroke();
    }
    const pr = 8+3*Math.sin(animT*2.4+hi);
    c.beginPath(); c.arc(hx,hy,pr,0,TAU); c.fillStyle=hexA(hub.col,.18); c.fill();
    c.strokeStyle=hub.col; c.lineWidth=1.5; c.stroke();
    c.beginPath(); c.arc(hx,hy,pr+6+((animT*1.5+hi)%1)*8,0,TAU);
    c.strokeStyle=hexA(hub.col,.25); c.stroke();
    c.fillStyle=hub.col; c.font=\`800 11px \${MONO}\`; c.fillText(hub.label, hx-14, hy+24);
    c.fillStyle=C.mute; c.font=\`700 8px \${MONO}\`; c.fillText(hub.zh, hx-16, hy+36);
  });

  // pulses along bezier
  c.globalCompositeOperation='lighter'; c.lineCap='round';
  flyPulses.forEach(p=>{
    p.u += p.v*dt; if(p.u>1) p.u=0;
    const hub=flyHubs[p.hub];
    const hx=hub.x*w, hy=hub.y*h;
    const x0=12, y0=hy, x1=hx, y1=hy, x2=cx-R2*.9, y2=cy;
    const bez=(u)=>{
      const u1=1-u;
      return [
        u1*u1*x0 + 2*u1*u*x1 + u*u*x2,
        u1*u1*y0 + 2*u1*u*y1 + u*u*y2
      ];
    };
    c.beginPath();
    for(let k=0;k<=6;k++){
      const u=clamp(p.u-.08+k*.08/6,0,1); const [x,y]=bez(u);
      k?c.lineTo(x,y):c.moveTo(x,y);
    }
    c.strokeStyle=hexA(hub.col,.15); c.lineWidth=5; c.stroke();
    c.strokeStyle=hub.col; c.lineWidth=1.5; c.stroke();
  });
  c.globalCompositeOperation='source-over';

  // dual ring body
  c.beginPath(); c.arc(cx,cy,R2,0,TAU); c.fillStyle='#0c1019'; c.fill();
  c.beginPath(); c.arc(cx,cy,R1,0,TAU); c.fillStyle='#121722'; c.fill();

  // gear teeth outer
  c.globalCompositeOperation='lighter';
  for(let i=0;i<48;i++){
    if(i%7===3||i%7===6) continue;
    const a=-wheelRot*2.4 + i*TAU/48, a2=a+(i%7===0?0.09:0.045);
    c.beginPath();
    c.arc(cx,cy,R2+4,a,a2); c.arc(cx,cy,R2+12,a2,a,true); c.closePath();
    c.fillStyle=hexA(C.cyan,.55); c.fill();
  }
  c.globalCompositeOperation='source-over';

  // tick marks
  for(let i=0;i<72;i++){
    const a=wheelRot + i*TAU/72, len=i%6===0?10:4;
    c.strokeStyle=hexA(C.cyan, i%6===0?.55:.2); c.lineWidth=.8;
    c.beginPath();
    c.moveTo(cx+Math.cos(a)*(R1+2), cy+Math.sin(a)*(R1+2));
    c.lineTo(cx+Math.cos(a)*(R1+2+len), cy+Math.sin(a)*(R1+2+len));
    c.stroke();
  }
  for(let i=0;i<96;i++){
    const a=-wheelRot*1.3 + i*TAU/96, len=i%8===0?8:3;
    c.strokeStyle=hexA(C.cyan,.18); c.lineWidth=.7;
    c.beginPath();
    c.moveTo(cx+Math.cos(a)*(R2-1), cy+Math.sin(a)*(R2-1));
    c.lineTo(cx+Math.cos(a)*(R2-1-len), cy+Math.sin(a)*(R2-1-len));
    c.stroke();
  }

  // spinning code blocks in band
  c.font=\`600 8px \${MONO}\`;
  flyBlocks.forEach((b,bi)=>{
    const th=wrapPI(b.th+wheelRot);
    // only draw front half-ish for depth
    if(Math.cos(th)<-0.15) return;
    c.save(); c.translate(cx,cy); c.rotate(th);
    const x0=R1+10+b.ind*6;
    const hi = (Math.floor(animT*1.4)+bi)%3;
    b.lines.forEach((ln,li)=>{
      const y=-12+li*10;
      if(li===hi){ c.fillStyle=C.cyan; c.globalAlpha=1; c.fillRect(x0-2,y-1, Math.min(70,c.measureText(ln).width+4), 9); c.fillStyle='#0c1019'; }
      else { c.fillStyle='#9ad7ff'; c.globalAlpha=.75; }
      c.fillText(ln, x0, y+7, 72);
    });
    c.restore();
  });
  c.globalAlpha=1;

  // radial streaks + dash runners
  c.globalCompositeOperation='lighter';
  for(let i=0;i<28;i++){
    const th=wrapPI(wheelRot*0.2 + i*TAU/28);
    const cp=Math.cos(th), sp=Math.sin(th);
    const x0=cx+cp*(R2+6), y0=cy+sp*(R2+6);
    const L=30+((i*17)%50);
    const hot=i%5===0;
    c.strokeStyle=hexA(hot?C.joint:C.cyan, hot?.55:.18);
    c.lineWidth=hot?1.4:.7;
    c.beginPath(); c.moveTo(x0,y0); c.lineTo(x0+cp*L, y0+sp*L); c.stroke();
    const dash=((animT*0.7)+(i*0.13))%1;
    const d0=dash*L, d1=Math.min(L,d0+10);
    c.strokeStyle=hexA('#e6fdff',.8); c.lineWidth=1.6;
    c.beginPath(); c.moveTo(x0+cp*d0,y0+sp*d0); c.lineTo(x0+cp*d1,y0+sp*d1); c.stroke();
  }

  // delivery shots
  for(let i=flyShots.length-1;i>=0;i--){
    const sh=flyShots[i]; sh.p+=dt*sh.v; if(sh.p>1.2){ flyShots.splice(i,1); continue; }
    const cp=Math.cos(sh.th), sp=Math.sin(sh.th);
    const r0=R2+10, reach=Math.max(50, w-(cx+cp*r0)+20);
    const a0=Math.min(reach, sh.p*reach), a1=Math.max(0,a0-sh.len);
    c.beginPath(); c.moveTo(cx+cp*(r0+a1), cy+sp*(r0+a1)); c.lineTo(cx+cp*(r0+a0), cy+sp*(r0+a0));
    c.strokeStyle=hexA(sh.col,.3); c.lineWidth=7; c.stroke();
    c.strokeStyle=sh.col; c.lineWidth=2; c.stroke();
    c.fillStyle='#fff'; c.beginPath(); c.arc(cx+cp*(r0+a0), cy+sp*(r0+a0), 2.2,0,TAU); c.fill();
  }

  // scanning beam
  {
    const a=wrapPI(animT*.9), bw=.22;
    c.beginPath();
    c.moveTo(cx+Math.cos(a-bw)*R1, cy+Math.sin(a-bw)*R1);
    c.arc(cx,cy,R2*1.8,a-bw,a);
    c.arc(cx,cy,R1,a,a-bw,true);
    c.closePath();
    c.fillStyle=hexA(C.cyan,.08); c.fill();
    c.strokeStyle=hexA(C.cyan,.4); c.lineWidth=1;
    c.beginPath(); c.moveTo(cx+Math.cos(a)*R1,cy+Math.sin(a)*R1); c.lineTo(cx+Math.cos(a)*R2*1.7,cy+Math.sin(a)*R2*1.7); c.stroke();
  }
  c.globalCompositeOperation='source-over';

  // center hub
  c.beginPath(); c.arc(cx,cy,R1*0.42,0,TAU); c.fillStyle='#0a0e16'; c.fill();
  c.strokeStyle=hexA(C.cyan,.45); c.lineWidth=2; c.stroke();
  c.beginPath(); c.arc(cx,cy,R1*0.28,0,TAU); c.strokeStyle=hexA(C.cyan,.2); c.stroke();
  // rotating core dots
  for(let i=0;i<6;i++){
    const a=wheelRot*3+i*TAU/6;
    c.beginPath(); c.arc(cx+Math.cos(a)*R1*.2, cy+Math.sin(a)*R1*.2, 2.2,0,TAU);
    c.fillStyle=i%2?C.good:C.cyan; c.fill();
  }
  c.fillStyle='#e8ebf4'; c.font=\`900 26px \${DISP}\`; c.textAlign='center';
  c.fillText(String(state.total), cx, cy+2);
  c.fillStyle=C.mute; c.font=\`700 9px \${MONO}\`; c.fillText('TASKS', cx, cy+18);
  c.textAlign='left';

  // occasional scanline glitch
  if(((animT*4)|0)%19===0){
    c.globalCompositeOperation='lighter';
    for(let k=0;k<3;k++){
      const y=Math.random()*h;
      c.fillStyle=hexA(C.cyan,.08);
      c.fillRect(0,y,w,2+Math.random()*10);
    }
    c.globalCompositeOperation='source-over';
  }

  const rpm=(spinVel/TAU*60);
  $('#flyRpm').textContent = '转速 '+rpm.toFixed(2)+' rpm · in-flight '+state.inFlight+' · shots '+flyShots.length;
}

/* ===== score spark ===== */
function drawScore(){
  const canvas=$('#qCv');
  const dpr=Math.min(2,devicePixelRatio||1);
  const w=canvas.clientWidth, h=canvas.clientHeight;
  if(!w||!h) return;
  if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){ canvas.width=Math.floor(w*dpr); canvas.height=Math.floor(h*dpr); }
  const c=canvas.getContext('2d');
  c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,w,h);
  // grid
  c.strokeStyle='rgba(26,255,122,.08)'; c.lineWidth=1;
  for(let x=0;x<w;x+=24){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,h); c.stroke(); }
  for(let y=0;y<h;y+=14){ c.beginPath(); c.moveTo(0,y); c.lineTo(w,y); c.stroke(); }
  const scores=state.scores;
  if(!scores.length){ c.fillStyle='#0f8f4a'; c.font=\`700 11px \${MONO}\`; c.fillText('waiting for tasks…',10,h/2+4); return; }
  const step=w/Math.max(scores.length-1,1);
  const pts=scores.map((s,i)=>({x:i*step,y:h-s.v*(h-14)-7, bad:s.bad, col:s.col}));
  // fill
  c.beginPath(); c.moveTo(pts[0].x,h); pts.forEach(p=>c.lineTo(p.x,p.y)); c.lineTo(pts[pts.length-1].x,h); c.closePath();
  c.fillStyle='rgba(26,255,122,.08)'; c.fill();
  // glow line
  c.beginPath(); pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));
  c.strokeStyle='rgba(26,255,122,.35)'; c.lineWidth=4; c.stroke();
  c.beginPath(); pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));
  c.strokeStyle='#1aff7a'; c.lineWidth=1.6; c.stroke();
  pts.forEach(p=>{ c.beginPath(); c.arc(p.x,p.y,2.2,0,TAU); c.fillStyle=p.bad?C.bad:'#9dffc4'; c.fill(); });
  const avg=scores.reduce((a,s)=>a+s.v,0)/scores.length;
  c.fillStyle='#1aff7a'; c.font=\`800 12px \${DISP}\`; c.shadowColor='rgba(26,255,122,.55)'; c.shadowBlur=8;
  c.fillText((avg*100).toFixed(0)+'% PASS', 8, 14); c.shadowBlur=0;
}

/* ===== matrix rain（多面板共用） ===== */
const MX_GLYPHS='ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789<>{}[]/#*$%';
const mxRainState=new WeakMap();
function drawMatrixRain(){
  $$('canvas.mx-rain').forEach(canvas=>{
    const wrap=canvas.parentElement; if(!wrap) return;
    const dpr=Math.min(2,devicePixelRatio||1);
    const w=wrap.clientWidth, h=wrap.clientHeight;
    if(!w||!h) return;
    let st=mxRainState.get(canvas);
    if(!st || canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){
      canvas.width=Math.floor(w*dpr); canvas.height=Math.floor(h*dpr);
      const cols=[];
      const n=Math.ceil(w/12);
      for(let i=0;i<n;i++) cols.push({y:Math.random()*h, speed:28+Math.random()*55, len:8+(Math.random()*14|0)});
      st={cols}; mxRainState.set(canvas, st);
    }
    const c=canvas.getContext('2d');
    c.setTransform(dpr,0,0,dpr,0,0);
    c.fillStyle='rgba(2,8,5,.18)'; c.fillRect(0,0,w,h);
    c.font='600 11px '+MONO;
    st.cols.forEach((col,i)=>{
      col.y += col.speed * 0.016;
      if(col.y - col.len*12 > h){ col.y = -Math.random()*40; col.speed=28+Math.random()*55; }
      const x=i*12+2;
      for(let k=0;k<col.len;k++){
        const yy=col.y - k*12;
        if(yy<0||yy>h) continue;
        const ch=MX_GLYPHS[(Math.random()*MX_GLYPHS.length)|0];
        c.fillStyle=k===0?'#d8ffe8':('rgba(26,255,122,'+(0.55-k*0.035)+')');
        c.fillText(ch, x, yy);
      }
    });
  });
}

/* ===== IK spider ===== */
const LEG_A=[.42,1.05,1.85,2.55], LEG_D=[150,128,122,142], FOOT=['dot','box','dot','bar'];
const SP={
  x:420,y:520,vx:0,vy:0,ang:.3,legs:[],tgt:null,q:[],mode:'walk',hold:0,
  tag:null,rect:null,lock:false,webs:[],anchor:null,felixSay:null,_yell:''
};
for(const s of [-1,1]) for(let j=0;j<4;j++){
  const d=LEG_D[j];
  SP.legs.push({a:s*LEG_A[j], d, L1:d*.8, L2:d*.86, side:s, j, front:j<2, fx:0,fy:0,sx:0,sy:0,tx:0,ty:0,t:-1,grab:false,foot:FOOT[(j+(s>0?2:0))%4],bx:0,by:0});
}
function plantLegs(){ for(const L of SP.legs){ const a=SP.ang+L.a; L.fx=SP.x+Math.cos(a)*L.d; L.fy=SP.y+Math.sin(a)*L.d; L.t=-1; } }
plantLegs();

function spiderGo(t, urgent){
  if(urgent) SP.q.unshift(t); else SP.q.push(t);
  if(SP.q.length>5) SP.q.length=5;
  if(urgent && SP.tgt){ if(SP.mode==='hold') release(); SP.tgt=null; }
}
function panelRect(sel){
  const el=$(sel); if(!el) return null;
  const board=$('#board').getBoundingClientRect();
  const r=el.getBoundingClientRect();
  const s=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s'))||1;
  return {x:(r.left-board.left)/s, y:(r.top-board.top)/s, w:r.width/s, h:r.height/s};
}
function deskWorld(i){
  const stage=$('#stage').getBoundingClientRect();
  const board=$('#board').getBoundingClientRect();
  const s=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s'))||1;
  const d=deskAt(i);
  const sx=stage.width/s/SW, sy=stage.height/s/SH;
  return {x:(stage.left-board.left)/s + d.x*sx, y:(stage.top-board.top)/s + d.y*sy, w:90*sx, h:70*sy};
}
function patrol(){
  const r=Math.random();
  if(r<.45){
    const d=pick(desks);
    const a=agents[d.i];
    return {kind:'patrol', rect:()=>deskWorld(d.i), text:a.busy?\`巡检 \${a.k} · 作业中\`:\`巡检 \${a.k} · 空闲\`, web:true, dur:2.2, card:AGENT_TO_CARD[d.i]??0};
  }
  if(r<.62) return {kind:'patrol', rect:()=>panelRect('#rules'), text:'规则核对 ✓', dur:1.6, card:-1};
  if(r<.78) return {kind:'patrol', rect:()=>panelRect('.pnl.fly'), text:'飞轮汇流 · pipeline', dur:1.8, card:-1};
  if(r<.9) return {kind:'patrol', rect:()=>panelRect('#feed'), text:\`读完 任务流\`, dur:1.5, card:-1};
  return {kind:'patrol', rect:()=>panelRect('#cards'), text:'扫描智能体卡', dur:1.6, card:-1};
}
function nextTarget(){ SP.tgt=SP.q.length?SP.q.shift():patrol(); SP.mode='walk'; }
function tgtPoint(T){ const r=T.rect(); if(!r) return {x:SP.x,y:SP.y}; return {x:clamp(r.x+r.w/2,40,1880), y:clamp(r.y+r.h/2,40,1040)}; }
function makeWeb(x,y){
  const pts=[], n=7;
  for(let i=0;i<n;i++){ const a=rnd(0,TAU), rad=rnd(18,48); pts.push({x:x+Math.cos(a)*rad,y:y+Math.sin(a)*rad}); }
  pts.push({x,y});
  const edges=[];
  for(let i=0;i<n;i++){ edges.push([i,n]); edges.push([i,(i+1)%n]); }
  SP.webs.push({pts,edges,born:animT,life:3.2});
}
function arrive(){
  const T=SP.tgt, r=T.rect();
  SP.mode='hold'; SP.hold=T.dur; SP.rect=r; SP.lock=!!T.lock;
  SP.tag={text:T.text, born:animT};
  if(T.card>=0){ const el=$('#card-'+T.card); if(el){ el.classList.add('on'); setTimeout(()=>el.classList.remove('on'),800); } }
  if(r){
    const corners=[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]], used=new Set();
    for(const [cx,cy] of corners){
      let best=null, bd=Infinity;
      for(const L of SP.legs){ if(used.has(L)) continue; const d=Math.hypot(L.fx-cx,L.fy-cy); if(d<bd){ bd=d; best=L; } }
      if(!best) continue; used.add(best);
      let tx=cx, ty=cy; const dx=tx-SP.x, dy=ty-SP.y, D=Math.hypot(dx,dy)||1, lim=(best.L1+best.L2)*.95;
      if(D>lim){ tx=SP.x+dx/D*lim; ty=SP.y+dy/D*lim; }
      best.grab=true; best.sx=best.fx; best.sy=best.fy; best.tx=tx; best.ty=ty; best.t=0;
    }
  }
  if(T.web) makeWeb(SP.x,SP.y);
  SP.anchor={x:SP.x,y:SP.y,born:animT};
}
function release(){
  SP.legs.forEach(L=>{ L.grab=false; });
  SP.rect=null; SP.lock=false; SP.tag=null; SP.mode='walk'; SP.tgt=null;
}
function spiderStep(dt){
  if(!SP.tgt) nextTarget();
  const T=SP.tgt;
  if(SP.mode==='walk'){
    const p=tgtPoint(T), dx=p.x-SP.x, dy=p.y-SP.y, d=Math.hypot(dx,dy);
    if(d<12) arrive();
    else {
      const sp=480*clamp(d/240,.22,1), k=Math.min(1,dt*5);
      SP.vx+=(dx/d*sp-SP.vx)*k; SP.vy+=(dy/d*sp-SP.vy)*k;
    }
  } else {
    const k=Math.pow(.002,dt); SP.vx*=k; SP.vy*=k;
    SP.hold-=dt; if(SP.hold<=0) release();
  }
  SP.x+=SP.vx*dt; SP.y+=SP.vy*dt;
  SP.x=clamp(SP.x,24,1896); SP.y=clamp(SP.y,70,1050);
  const spd=Math.hypot(SP.vx,SP.vy);
  if(spd>25) SP.ang+=wrapPI(Math.atan2(SP.vy,SP.vx)-SP.ang)*Math.min(1,dt*6);
  let stepping=SP.legs.filter(L=>L.t>=0).length;
  SP.legs.forEach((L,i)=>{
    const ba=SP.ang+L.a; L.bx=SP.x+Math.cos(ba)*18; L.by=SP.y+Math.sin(ba)*16;
    if(L.t>=0){ L.t+=dt/.15; const k=ease(Math.min(1,L.t)); L.fx=lerp(L.sx,L.tx,k); L.fy=lerp(L.sy,L.ty,k); if(L.t>=1){ L.t=-1; stepping--; } return; }
    if(L.grab) return;
    const rx=SP.x+Math.cos(ba)*L.d+SP.vx*.2, ry=SP.y+Math.sin(ba)*L.d+SP.vy*.2;
    const off=Math.hypot(L.fx-rx,L.fy-ry);
    if(off>L.d*.42 && stepping<3){
      const nb=SP.legs.filter((M,j)=>j!==i && ((M.side===L.side && Math.abs(M.j-L.j)===1)||(M.side!==L.side && M.j===L.j)));
      if(nb.some(M=>M.t>=0)) return;
      L.sx=L.fx; L.sy=L.fy; L.tx=rx+SP.vx*.08+rnd(-6,6); L.ty=ry+SP.vy*.08+rnd(-6,6); L.t=0; stepping++;
    }
  });
}
function knee(L){
  const dx=L.fx-L.bx, dy=L.fy-L.by, D0=Math.hypot(dx,dy)||1, Rm=L.L1+L.L2;
  if(D0>=Rm*.999) return [L.bx+dx/D0*L.L1, L.by+dy/D0*L.L1];
  const a=(L.L1*L.L1-L.L2*L.L2+D0*D0)/(2*D0), h=Math.sqrt(Math.max(0,L.L1*L.L1-a*a));
  const px=L.bx+dx*a/D0, py=L.by+dy*a/D0, nx=-dy/D0, ny=dx/D0;
  const fx=Math.cos(SP.ang), fy=Math.sin(SP.ang), sgn=L.front?1:-1;
  return (nx*fx+ny*fy)*sgn>0 ? [px+nx*h,py+ny*h] : [px-nx*h,py-ny*h];
}
/** 粗锥形腿段：用四边形模拟圆柱侧视 + 高光棱 */
function strokeLimb(c, x0,y0,x1,y1, w0,w1, col, shade){
  const dx=x1-x0, dy=y1-y0, D=Math.hypot(dx,dy)||1;
  const nx=-dy/D, ny=dx/D;
  c.beginPath();
  c.moveTo(x0+nx*w0, y0+ny*w0);
  c.lineTo(x1+nx*w1, y1+ny*w1);
  c.lineTo(x1-nx*w1, y1-ny*w1);
  c.lineTo(x0-nx*w0, y0-ny*w0);
  c.closePath();
  const g=c.createLinearGradient(x0-nx*w0,y0-ny*w0, x0+nx*w0,y0+ny*w0);
  g.addColorStop(0, hexA('#031018',.95));
  g.addColorStop(.35, hexA(col, shade));
  g.addColorStop(.55, hexA('#e6fdff', .55));
  g.addColorStop(1, hexA('#021018',.9));
  c.fillStyle=g; c.fill();
  c.strokeStyle=hexA(col,.55); c.lineWidth=1; c.stroke();
  // 脊线高光
  c.beginPath(); c.moveTo(x0+nx*w0*.25, y0+ny*w0*.25); c.lineTo(x1+nx*w1*.2, y1+ny*w1*.2);
  c.strokeStyle=hexA('#e6fdff',.35); c.lineWidth=1.2; c.stroke();
}
function jointBall(c,x,y,r,col){
  const g=c.createRadialGradient(x-r*.35,y-r*.4, r*.1, x,y,r);
  g.addColorStop(0,'#e6fdff'); g.addColorStop(.35,col); g.addColorStop(1,'#03141c');
  c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill();
  c.strokeStyle=hexA(col,.7); c.lineWidth=1; c.stroke();
}
function drawLeg3D(c, L, kx, ky, depth){
  const hot = L.grab || L.t>=0;
  const col = hot ? C.joint : C.cyan;
  // 落点阴影
  c.fillStyle='rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(L.fx+2, L.fy+5, 10, 3.5, 0,0,TAU); c.fill();
  // 远侧更暗
  const shade = depth>0 ? .55 : .85;
  strokeLimb(c, L.bx,L.by, kx,ky, 5.2, 3.6, col, shade);
  strokeLimb(c, kx,ky, L.fx,L.fy, 3.4, 1.6, col, shade*.9);
  jointBall(c, L.bx, L.by, 3.2, col);
  jointBall(c, kx, ky, 4.2, col);
  // 足尖爪
  const dx=L.fx-kx, dy=L.fy-ky, D=Math.hypot(dx,dy)||1;
  const ux=dx/D, uy=dy/D, px=-uy, py=ux;
  c.beginPath();
  c.moveTo(L.fx+ux*5, L.fy+uy*5);
  c.lineTo(L.fx-px*4-ux*1, L.fy-py*4-uy*1);
  c.lineTo(L.fx+px*4-ux*1, L.fy+py*4-uy*1);
  c.closePath();
  c.fillStyle=hexA(col,.9); c.fill();
  if(L.foot==='box'){
    c.save(); c.translate(L.fx,L.fy);
    c.strokeStyle=hexA(col,.5); c.lineWidth=1.2;
    c.strokeRect(-28,-7,56,14);
    c.restore();
  } else if(L.foot==='bar'){
    c.fillStyle=hexA(col,.55); c.fillRect(L.fx-14, L.fy-2, 28, 4);
  }
  jointBall(c, L.fx, L.fy, 3.4, col);
}
function drawSpiderBody3D(c){
  const spd=Math.hypot(SP.vx,SP.vy);
  const bob=Math.sin(animT*(spd>40?10:3.2))* (spd>40?2.2:1.1);
  const pitch=clamp(spd/700,0,.12);
  const roll=Math.sin(animT*2.4)*0.04 + wrapPI(0)*0;
  const hot=!!(SP.felixSay&&SP.felixSay.hot);
  const col=hot?(SP.felixSay.col||C.bad):C.cyan;

  // 地面投影
  c.save();
  c.translate(SP.x+8, SP.y+18);
  c.scale(1.55, .45);
  const sh=c.createRadialGradient(0,0,2,0,0,48);
  sh.addColorStop(0,'rgba(0,0,0,.48)'); sh.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=sh; c.beginPath(); c.arc(0,0,48,0,TAU); c.fill();
  c.restore();

  c.save();
  c.translate(SP.x, SP.y+bob);
  c.rotate(SP.ang);
  c.transform(1, roll, 0, 1-pitch*0.35, 0, 0);
  c.scale(1.58, 1.58); // 整体放大，避免被粗腿淹没

  // —— 腹（后）椭圆体 ——
  c.save(); c.translate(-16,0);
  c.beginPath(); c.ellipse(0,4,22,15,0,0,TAU);
  c.fillStyle='rgba(2,8,14,.75)'; c.fill();
  const ab=c.createRadialGradient(-7,-7,2, 2,2,26);
  ab.addColorStop(0, hexA('#b8fbff',.35));
  ab.addColorStop(.25, hexA(col,.55));
  ab.addColorStop(.65, '#061820');
  ab.addColorStop(1, '#02080e');
  c.beginPath(); c.ellipse(0,0,21,14,0,0,TAU); c.fillStyle=ab; c.fill();
  c.strokeStyle=hexA(col,.85); c.lineWidth=1.7; c.stroke();
  for(let i=-2;i<=2;i++){
    c.beginPath(); c.ellipse(i*4,0, 2.6, 11.5, 0, -1.1, 1.1);
    c.strokeStyle=hexA(col,.22); c.lineWidth=1; c.stroke();
  }
  c.beginPath(); c.ellipse(-4,-6,12,4, -.2, 0, TAU);
  c.fillStyle='rgba(230,253,255,.14)'; c.fill();
  c.beginPath(); c.ellipse(-20,0,4.2,3.2,0,0,TAU);
  c.fillStyle='#031018'; c.fill(); c.strokeStyle=hexA(col,.6); c.stroke();
  c.restore();

  // —— 头胸（前） ——
  c.save(); c.translate(14,0);
  c.beginPath(); c.ellipse(1,4,16,11,0,0,TAU); c.fillStyle='rgba(2,8,14,.7)'; c.fill();
  const ce=c.createRadialGradient(-4,-5,1, 1,1,17);
  ce.addColorStop(0,'#e6fdff'); ce.addColorStop(.3, hexA(col,.7)); ce.addColorStop(1,'#03141c');
  c.beginPath(); c.ellipse(0,0,15,10.5,0,0,TAU); c.fillStyle=ce; c.fill();
  c.strokeStyle=hexA(col,.9); c.lineWidth=1.8; c.stroke();
  c.beginPath(); c.moveTo(-10,0); c.quadraticCurveTo(0,-9,13,0); c.quadraticCurveTo(0,3,-10,0);
  c.fillStyle=hexA(col,.18); c.fill();

  [[-1,-1],[1,1]].forEach((s)=>{
    const sy=s[1];
    strokeLimb(c, 8, sy*4, 20, sy*9, 2.6, 1.3, col, .7);
    jointBall(c, 20, sy*9, 2.4, col);
  });
  c.fillStyle=hexA(col,.9);
  c.beginPath(); c.moveTo(12,-3); c.lineTo(23,-7); c.lineTo(15,0); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(12,3); c.lineTo(23,7); c.lineTo(15,0); c.closePath(); c.fill();

  const eyes=[[11,-4,2.9],[11,4,2.9],[7,-6.5,1.6],[7,6.5,1.6],[15,-1.5,1.3],[15,1.5,1.3]];
  eyes.forEach(([ex,ey,er],i)=>{
    const eg=c.createRadialGradient(ex-er*.3,ey-er*.3,0, ex,ey,er);
    eg.addColorStop(0,'#fff'); eg.addColorStop(.4, i<2?'#7dfff0':col); eg.addColorStop(1,'#021018');
    c.fillStyle=eg; c.beginPath(); c.arc(ex,ey,er,0,TAU); c.fill();
    if(i<2){
      c.strokeStyle=hexA(col,.5); c.lineWidth=1;
      c.beginPath(); c.arc(ex,ey, er+2.4+Math.sin(animT*6+i)*.5, 0, TAU); c.stroke();
    }
  });
  c.restore();

  c.beginPath(); c.ellipse(-1,0,6.5,5.5,0,0,TAU);
  const mid=c.createRadialGradient(-1,-1,0,0,0,7);
  mid.addColorStop(0,hexA(col,.8)); mid.addColorStop(1,'#031018');
  c.fillStyle=mid; c.fill(); c.strokeStyle=hexA('#e6fdff',.45); c.stroke();

  c.globalCompositeOperation='lighter';
  c.strokeStyle=hexA(col,.2+.15*Math.sin(animT*3)); c.lineWidth=1.3;
  c.beginPath(); c.ellipse(0,0, 34+Math.sin(animT*2)*2, 13, 0,0,TAU); c.stroke();
  c.beginPath(); c.ellipse(0,0, 27, 20+Math.sin(animT*2.4), Math.PI/5,0,TAU); c.stroke();
  c.globalCompositeOperation='source-over';

  const core=c.createRadialGradient(0,-1,0,0,0,7);
  core.addColorStop(0,'#fff'); core.addColorStop(.4,col); core.addColorStop(1,'transparent');
  c.fillStyle=core; c.beginPath(); c.arc(0,0,7,0,TAU); c.fill();

  c.restore();
}
function drawSpiderLayer(){
  const canvas=$('#spider');
  const dpr=Math.min(2,devicePixelRatio||1);
  if(canvas.width!==Math.floor(1920*dpr)||canvas.height!==Math.floor(1080*dpr)){
    canvas.width=Math.floor(1920*dpr); canvas.height=Math.floor(1080*dpr);
  }
  const c=canvas.getContext('2d');
  c.setTransform(dpr,0,0,dpr,0,0);
  c.clearRect(0,0,1920,1080);

  // webs
  for(let i=SP.webs.length-1;i>=0;i--){
    const W=SP.webs[i], e=animT-W.born; if(e>W.life){ SP.webs.splice(i,1); continue; }
    const grow=clamp(e/.6,0,1), fade=clamp((W.life-e)/.6,0,1);
    c.strokeStyle=\`rgba(230,232,240,\${.45*fade})\`; c.lineWidth=1; c.beginPath();
    for(const [p,q] of W.edges){ const A=W.pts[p], B=W.pts[q]; c.moveTo(A.x,A.y); c.lineTo(lerp(A.x,B.x,grow), lerp(A.y,B.y,grow)); }
    c.stroke();
    c.fillStyle=hexA(C.joint,fade); for(const p of W.pts){ c.beginPath(); c.arc(p.x,p.y,2.2,0,TAU); c.fill(); }
  }
  // drag silk
  if(SP.anchor && SP.mode==='walk'){
    const e=animT-SP.anchor.born, a=clamp(1-e/2.5,0,1);
    if(a>0){ c.setLineDash([3,5]); c.strokeStyle=hexA(C.cyan,.35*a); c.lineWidth=1; c.beginPath(); c.moveTo(SP.anchor.x,SP.anchor.y); c.lineTo(SP.x,SP.y); c.stroke(); c.setLineDash([]); }
  }
  // lock rect
  if(SP.rect){
    const r=SP.rect, pul=.6+.4*Math.sin(animT*8), col=SP.lock?C.joint:C.cyan, L=12;
    c.fillStyle=hexA(col,.06*pul); c.fillRect(r.x,r.y,r.w,r.h);
    c.strokeStyle=col; c.lineWidth=2; c.beginPath();
    c.moveTo(r.x,r.y+L); c.lineTo(r.x,r.y); c.lineTo(r.x+L,r.y);
    c.moveTo(r.x+r.w-L,r.y); c.lineTo(r.x+r.w,r.y); c.lineTo(r.x+r.w,r.y+L);
    c.moveTo(r.x+r.w,r.y+r.h-L); c.lineTo(r.x+r.w,r.y+r.h); c.lineTo(r.x+r.w-L,r.y+r.h);
    c.moveTo(r.x+L,r.y+r.h); c.lineTo(r.x,r.y+r.h); c.lineTo(r.x,r.y+r.h-L); c.stroke();
  }

  // 腿按深度排序：朝向后方的先画
  const fx=Math.cos(SP.ang), fy=Math.sin(SP.ang);
  const legDraw=SP.legs.map((L,i)=>{
    const [kx,ky]=knee(L);
    const midX=(L.bx+L.fx)*.5, midY=(L.by+L.fy)*.5;
    const depth=(midX-SP.x)*(-fy)+(midY-SP.y)*fx; // 相对朝向的侧向深度
    return {L,kx,ky,depth,i};
  }).sort((a,b)=>a.depth-b.depth);

  // 先画全部腿，再画放大躯干盖住髋部，避免身子被腿淹没
  legDraw.forEach(d=>drawLeg3D(c,d.L,d.kx,d.ky,d.depth<=0?1:0));
  drawSpiderBody3D(c);

  // patrol tag
  if(SP.tag){
    const k=clamp((animT-SP.tag.born)/.22,0,1);
    c.font=\`800 13px \${MONO}\`;
    const tw=c.measureText(SP.tag.text).width, bw=tw+26, bh=26;
    const r=SP.rect;
    let tx=r?r.x+6:SP.x+24, ty=r?r.y-bh-10:SP.y-64;
    if(ty<60) ty=r?r.y+r.h+10:SP.y+40;
    tx=clamp(tx,6,1914-bw); ty=clamp(ty,60,1074-bh);
    c.globalAlpha=k;
    c.strokeStyle=hexA(C.cyan,.7); c.lineWidth=1; c.beginPath(); c.moveTo(SP.x,SP.y); c.lineTo(tx+10,ty+bh/2); c.stroke();
    rr(c,tx,ty,bw,bh,3); c.fillStyle='rgba(4,14,20,.95)'; c.fill(); c.strokeStyle=C.cyan; c.lineWidth=1.6; c.stroke();
    c.fillStyle=C.cyan; c.fillRect(tx+8,ty+9,7,8);
    c.fillStyle='#e6fdff'; c.fillText(SP.tag.text, tx+20, ty+17.5);
    c.globalAlpha=1;
  }

  // Felix status bubble from mouth
  if(SP.felixSay){
    const phase=SP.felixSay.phase||'', sub=SP.felixSay.sub||'', col=SP.felixSay.col||C.cyan, hot=!!SP.felixSay.hot;
    const mx=SP.x+Math.cos(SP.ang)*48, my=SP.y+Math.sin(SP.ang)*48;
    c.font=\`900 18px \${DISP}\`;
    const pw=Math.min(420,c.measureText(phase).width);
    c.font=\`700 12px \${MONO}\`;
    const sw=Math.min(420,c.measureText(sub).width);
    const bw=Math.max(pw,sw)+28, bh=sub?48:30;
    let bx=mx+18, by=my-bh-16;
    if(by<60) by=my+22;
    bx=clamp(bx,8,1912-bw);
    c.strokeStyle=hexA(col,.75); c.lineWidth=1.4; c.beginPath(); c.moveTo(mx,my); c.lineTo(bx+14,by+bh*.55); c.stroke();
    rr(c,bx,by,bw,bh,4);
    c.fillStyle=hot?'rgba(40,8,12,.94)':'rgba(4,14,20,.94)'; c.fill();
    c.strokeStyle=col; c.lineWidth=2; c.stroke();
    c.fillStyle=col; c.font=\`900 18px \${DISP}\`; c.fillText(phase,bx+12,by+20);
    if(sub){ c.fillStyle='#d7dde8'; c.font=\`700 12px \${MONO}\`; c.fillText(sub,bx+12,by+38); }
  }
}

/* ===== state / sync ===== */
const state = {
  snap:null, total:0, passN:0, failN:0, awaitN:0, inFlight:0,
  scores:[], bins:new Array(18).fill(0.15), liveLabel:'STANDBY'
};
let animT=0;

const codeType = { idx:0, line:0, col:0, hold:0, pause:0, dirty:true };
const scrolls = {
  feed:{el:null, y:0, speed:22},
  rules:{el:null, y:0, speed:14},
  rtab:{el:null, y:0, speed:12}
};
function bindScrolls(){
  scrolls.feed.el = $('#feedTrack');
  scrolls.rules.el = $('#rulesTrack');
  scrolls.rtab.el = $('#rtabTrack');
  scrolls.rtab.speed = 18;
}
function resetScroll(name){
  const s=scrolls[name]; if(!s) return; s.y=0;
  if(s.el) s.el.style.transform='translateY(0)';
}
function tickScroll(dt){
  Object.values(scrolls).forEach(s=>{
    if(!s.el) return;
    const h = s.el.scrollHeight/2;
    if(h < 8) return;
    s.y += s.speed * dt;
    if(s.y >= h) s.y -= h;
    s.el.style.transform = 'translateY(' + (-s.y) + 'px)';
  });
}
function dupScrollHtml(inner){
  // 复制一份做无缝循环
  return inner + inner;
}
function nextCodeSet(){
  codeType.idx = (codeType.idx+1) % CODESETS.length;
  codeType.line = 0; codeType.col = 0; codeType.hold = 0; codeType.pause = 0; codeType.dirty = true;
}
function renderCode(dt){
  const cs = CODESETS[codeType.idx];
  if(codeType.hold > 0){
    codeType.hold -= dt;
    if(codeType.hold <= 0) nextCodeSet();
  } else if(codeType.pause > 0){
    codeType.pause -= dt;
  } else {
    const line = cs.lines[codeType.line] || '';
    const step = Math.random() < .35 ? 2 : 1;
    codeType.col += step;
    codeType.dirty = true;
    if(codeType.col >= line.length){
      codeType.col = line.length;
      if(codeType.line < cs.lines.length - 1){
        codeType.line += 1; codeType.col = 0; codeType.pause = 0.18;
      } else {
        codeType.hold = 1.6;
      }
    }
  }
  if(!codeType.dirty && codeType.hold <= 0) return;
  codeType.dirty = false;
  $('#codeMeta').textContent = cs.file;
  let html = '<div class="fn">'+cs.file+'<i>typing…</i></div>';
  for(let i=0;i<=codeType.line && i<cs.lines.length;i++){
    const full = cs.lines[i];
    const shown = i < codeType.line ? full : full.slice(0, codeType.col);
    const cur = i === codeType.line && codeType.hold <= 0;
    html += '<div class="ln'+(cur?' cur':'')+'"><b>'+(i+1)+'</b>'+shown.replace(/</g,'&lt;')+(cur?'<span class="caret"></span>':'')+'</div>';
  }
  const el=$('#code');
  el.innerHTML = html;
  // 打字超出可视区时跟到底部，换文件时滚回顶部
  if(codeType.line===0 && codeType.col<=2) el.scrollTop = 0;
  else el.scrollTop = el.scrollHeight;
}

function applyMetrics(s){
  state.snap=s;
  const st=s.stats||{};
  const passN=(st.analyzed||0)+(st.awaiting_review||0)+(st.mr_created||0);
  const failN=st.failed||0;
  const total=st.total||0;
  const awaitN=st.awaiting_review||0;
  const inFlight=(st.analyzing||0)+(st.fixing||0)+(st.routed||0)+(st.pending||0);
  state.total=total; state.passN=passN; state.failN=failN; state.awaitN=awaitN; state.inFlight=inFlight;

  // 飞轮数字：任务总量 / 已分析通过类 / 失败 / 待审
  $('#outBig').textContent=fmt(total);
  $('#kTok').textContent=fmt((st.analyzed||0)+(st.mr_created||0));
  $('#kCost').textContent=fmt(failN);
  $('#kPer').textContent=fmt(awaitN);

  // 今日 vs 累计（不再虚构日目标 5）
  const dayTotal=s.today?.total||0;
  const dayFail=s.today?.failed||0;
  $('#goalTxt').textContent=fmt(dayTotal)+' / '+fmt(total);
  $('#goalPct').textContent=(total?((dayTotal/total)*100):0).toFixed(0)+'%';
  $('#goalBar').style.width=clamp(total?dayTotal/total:0,0,1)*100+'%';
  const d=new Date();
  $('#dayTxt').textContent='TODAY '+fmt(dayTotal)+' · fail '+dayFail+' · avg '+(s.avgDurationSec||0)+'s · '+MON[d.getMonth()]+' '+pad(d.getDate());

  // 工位计数：一一对应真实字段，禁止同一指标刷到多个无关工位
  agents.forEach(a=>{ a.outs=0; a.say=''; a.busy=false; });
  agents[0].outs=total;
  agents[1].outs=s.processedMessages||0;                 // WATCH 已处理消息
  agents[2].outs=(s.keywords||[]).length;                // FILTER 关键词规则数
  agents[3].outs=(st.pending||0)+(st.routed||0);         // ROUTE 排队/路由中
  agents[4].outs=(st.analyzing||0)+(st.analyzed||0);     // ANALYZE
  agents[5].outs=(s.byNeedFix?.no||0)+(s.byNeedFix?.yes||0); // PLAN 已出方案
  agents[6].outs=(st.fixing||0)+(s.byNeedFix?.yes||0);  // FIX
  agents[7].outs=s.byRisk?.high||0;                      // PROOF 高风险待核
  agents[8].outs=st.mr_created||0;                       // GIT/MR 创建数
  agents[9].outs=(st.mr_created||0)+(st.awaiting_review||0);
  agents[10].outs=st.awaiting_review||0;                 // REVIEW
  agents[11].outs=s.processedMessages||0;                // NOTIFY≈已回执消息
  agents[12].outs=s.processedMessages||0;                // VAULT 归档
  agents[13].outs=inFlight;                              // CRAWLER 在途

  const byUpdated=[...(s.tasks||[])].sort((a,b)=>Date.parse(b.updatedAt||b.createdAt||0)-Date.parse(a.updatedAt||a.createdAt||0));
  const newest=byUpdated[0]||null;
  const recent=(t,ms)=>{ const ts=Date.parse(t?.updatedAt||t?.createdAt||''); return Number.isFinite(ts)&&(Date.now()-ts)<(ms||30*60*1000); };
  const ACTIVE=['pending','routed','analyzing','fixing'];
  let live=null;
  if(newest && ACTIVE.includes(newest.status)) live=newest;
  else if(newest && newest.status==='awaiting_review' && recent(newest)) live=newest;
  else if(newest && newest.status==='failed' && recent(newest)) live=newest;
  else if(s.busy) live={status:'scanning', summary:'cron tick · ingest', shortId:'', projectName:(s.projects[0]||{}).name||'', id:'scan'};

  const passed=!!(newest && recent(newest) && newest.status==='analyzed' && newest.needFix===false && !live);
  if(live){
    const ai=STATUS_AGENT[live.status] ?? (live.status==='scanning'?13:1);
    agents[ai].busy=true;
    agents[ai].say=(live.summary||live.status||'').slice(0,14);
    agents[0].busy=true; agents[0].say=s.busy?'watch·tick':'调度中';
    agents[13].busy=true; agents[13].say=inFlight?'在途'+inFlight:'巡检';
    state.liveLabel=agents[ai].k+' · '+(live.status||'').toUpperCase();
    setFlyBits(live.status);
    const liveKey=live.id||live.status;
    if(state._liveKey!==liveKey){
      state._liveKey=liveKey;
      const from=deskAt(Math.max(0,ai-1)).i, to=ai;
      shootPacket(from, to, agents[ai].col);
    }
  } else {
    agents[13].busy=true; agents[13].say='待命 · cron '+(s.cron||'');
    agents[0].say=((s.projects||[]).map(p=>p.name).filter(Boolean).join('/')||'Felix').slice(0,14);
    state.liveLabel=s.busy?'TICK':'STANDBY';
    state._liveKey='';
    setFlyBits(s.busy?'scanning':'analyzed');
  }
  syncTopCards(s);

  // 作战室柱：最近任务真实结果序列（失败低、通过高）
  const chron=[...(s.tasks||[])].slice(0,18).reverse();
  state.bins = chron.length
    ? chron.map(t=>t.status==='failed'?0.18:t.status==='awaiting_review'?0.92:t.needFix===false?0.88:clamp(riskScore(t.risk),0.3,0.95))
    : new Array(18).fill(0.08);

  const isScan=!!(live&&(live.status==='scanning'||live.status==='pending'));
  const isWork=!!(live&&['routed','analyzing','fixing'].includes(live.status));
  const isBug=!!(live&&live.status==='failed');
  const isReview=!!(live&&live.status==='awaiting_review');
  const isRed=isBug, isYellow=isWork, isGreen=isScan||isReview, hot=isBug||isWork;

  if(!live){
    SP.felixSay={
      phase: passed?'巡查通过':'待命',
      sub: passed
        ? [newest.shortId,newest.projectName,(newest.summary||'无需改码')].filter(Boolean).join(' · ').slice(0,42)
        : ((s.projects[0]?.name||'Felix')+' · 已处理 '+(s.processedMessages||0)).slice(0,42),
      hot:false, col:passed?C.good:C.cyan
    };
  } else {
    const PHASE={
      scanning:['巡查中',true],pending:['巡查中',true],routed:['排查中',true],analyzing:['排查中',true],
      analyzed:['分析完成',false],fixing:['修复中',true],mr_created:['MR 已创建',false],
      awaiting_review:['待人工审核',true],failed:['处理失败',true]
    };
    const conf=PHASE[live.status]||['处理中',true];
    const col=isRed?C.bad:(isYellow?C.warn:C.good);
    SP.felixSay={
      phase:conf[0],
      sub:[live.shortId,live.projectName,(live.summary||live.error||live.status)].filter(Boolean).join(' · ').slice(0,42),
      hot:!!conf[1], col
    };
    const key=live.id||live.status;
    if(hot && SP._yell!==key){
      SP._yell=key;
      const ai=STATUS_AGENT[live.status]??1;
      const ci=STATUS_CARD[live.status]??AGENT_TO_CARD[ai]??0;
      spiderGo({kind:'patrol', rect:()=>deskWorld(ai), text:conf[0], dur:2.4, card:ci, web:true}, true);
    }
  }

  const wrap=$('#wrap'), glow=$('#glow'), corner=$('#corner');
  wrap.classList.toggle('alert-red',isRed);
  wrap.classList.toggle('alert-yellow',isYellow);
  wrap.classList.toggle('alert-green',isGreen);
  glow.className='glow'+(isRed||isYellow||isGreen?' on':'')+(isRed?' red':'')+(isYellow?' yellow':'')+(isGreen?' green':'')+(hot?' hot':'');
  corner.className='corner'+(isRed||isYellow||isGreen?' on':'')+(isYellow?' yellow':'')+(isRed?' red':'')+(hot?' hot':'');
  if(isRed||isYellow||isGreen){
    let tag='OK', zh='正常';
    if(isBug){tag='BUG';zh='失败';}
    else if(live.status==='fixing'){tag='FIX';zh='修复中';}
    else if(live.status==='analyzing'||live.status==='routed'){tag='WORK';zh='排查中';}
    else if(live.status==='scanning'||live.status==='pending'){tag='SCAN';zh='巡查中';}
    else if(live.status==='awaiting_review'){tag='REVIEW';zh='待审';}
    corner.querySelector('i').innerHTML=tag+'<small>'+zh+'</small>';
  }

  // feed（矩阵流）
  const items=(s.tasks||[]).slice(0,18);
  $('#feedMeta').textContent=items.length+' live';
  const feedSrc=items.length?items:[{status:'idle',updatedAt:new Date().toISOString(),createdAt:new Date().toISOString(),shortId:'T-0000',summary:'awaiting inbound signal',error:null}];
  const feedLis = feedSrc.map((t,i)=>{
    const ai=STATUS_AGENT[t.status]||0;
    const when=new Date(t.updatedAt||t.createdAt);
    const verb=t.status==='failed'?'REJECT':t.status==='awaiting_review'?'SHIP':t.status==='analyzed'?'HAND':'DISPATCH';
    const stCls=t.status==='failed'?' bad':(verb==='SHIP'?' ship':'');
    const msg=(verb+' · '+(t.summary||t.error||t.status||'')).slice(0,36).replace(/</g,'&lt;');
    return '<div class="mx-row cols4'+(i===0?' hi':'')+'"><span class="ts">'+pad(when.getHours())+':'+pad(when.getMinutes())+':'+pad(when.getSeconds())+
      '</span><span class="id">'+(AG[ai]?.k||'SYS')+'</span><span class="msg">'+msg+'</span><span class="st'+stCls+'">'+(t.shortId||'----')+'</span></div>';
  }).join('');
  const feedSig=feedSrc.slice(0,6).map(t=>t.shortId+(t.status||'')+(t.updatedAt||'')).join('|');
  if(($('#feed').dataset.sig||'')!==feedSig){ $('#feed').innerHTML=dupScrollHtml(feedLis); $('#feed').dataset.sig=feedSig; resetScroll('feed'); }

  // 折线：按任务时间序的真实通过率/风险
  state.scores=(s.tasks||[]).slice(0,30).reverse().map(t=>{
    let v=0.5;
    if(t.status==='failed') v=0.18;
    else if(t.status==='awaiting_review'||t.status==='mr_created') v=0.92;
    else if(t.needFix===false) v=0.95;
    else if(t.needFix===true) v=0.7;
    else v=riskScore(t.risk);
    // 时长越短略抬一点（有真实 durationSec）
    if(t.durationSec>0 && t.status!=='failed') v=clamp(v + clamp(1-t.durationSec/600,-0.08,0.08),0.05,1);
    return {v, col:AG[STATUS_AGENT[t.status]||4].col, bad:t.status==='failed'};
  });

  const focus=(s.tasks||[]).find(t=>t.summary)||(s.tasks||[])[0];
  $('#revMeta').textContent='REVIEWED '+((s.stats.analyzed||0)+(s.stats.awaiting_review||0));
  if(focus){
    const ai=STATUS_AGENT[focus.status]||4;
    const wi=focus.needFix===false?1:(focus.status==='failed'?2:0);
    $('#rvId').textContent=focus.shortId;
    $('#rvName').textContent=(focus.summary||focus.projectName||'task').slice(0,28);
    $('#rvWf').textContent=WF[wi].id+' · '+WF[wi].zh;
    $('#rvBy').textContent='by '+AG[ai].k;
    $('#rvStats').innerHTML=
      '<span>RISK<b>'+(focus.risk||'—')+'</b></span>'+
      '<span>NEED FIX<b>'+(focus.needFix==null?'—':focus.needFix?'YES':'NO')+'</b></span>'+
      '<span>DUR<b>'+(focus.durationSec||0)+'s</b></span>';
    const checks=[
      ['根因清晰', focus.rootCause?'PASS':'DROP', !focus.rootCause],
      ['风险评级', focus.risk||'缺失', !focus.risk],
      ['数据影响', focus.dataImpactAffected==null?'未评估':(focus.dataImpactAffected?'affected':'none'), focus.dataImpactAffected==null],
      ['最小改动', focus.needFix==null?'—':(focus.needFix?'needFix':'no-fix'), false],
      ['MR 目标', (s.mrTargets||[]).join('+')||'main+dev', false],
      ['处理时限', (focus.durationSec||0)+'s', (focus.durationSec||0)>600]
    ];
    $('#chk').innerHTML=checks.map(([n,v,bad])=>'<li class="'+(bad?'bad':'')+'"><span>'+n+'</span><em>'+v+'</em></li>').join('');
    const ok=focus.status!=='failed';
    const vd=$('#verdict');
    vd.className='verdict '+(ok?'ok':'bad');
    vd.innerHTML='<span>'+(ok?'PASS':'FAIL')+'</span><span>'+(ok?(focus.risk||'ok'):(focus.error||'failed').slice(0,18))+'</span>';
  }

  const mkMx = (t,i,ghost)=>{
    const ok=t.status!=='failed';
    const when=new Date(t.updatedAt||t.createdAt||Date.now());
    const ts=pad(when.getHours())+':'+pad(when.getMinutes())+':'+pad(when.getSeconds());
    const st=ok?(t.status||'ok').toUpperCase().slice(0,10):(t.error||'FAILED').slice(0,10);
    const msg=(t.summary||t.projectName||t.status||'—').slice(0,28).replace(/</g,'&lt;');
    return '<div class="mx-row cols5'+(ghost?' ghost':'')+(i===0&&!ghost?' hi':'')+'"><span class="ts">'+ts+
      '</span><span class="id">'+(t.shortId||'T-????')+'</span><span class="msg">'+msg+
      '</span><span class="st'+(ok?'':' bad')+'">'+st+'</span><span class="dur">'+(t.durationSec||0)+'s</span></div>';
  };
  const baseTasks=(s.tasks||[]).slice(0,10);
  const filler=baseTasks.length?baseTasks:[{shortId:'T-0000',summary:'awaiting inbound signal',status:'idle',durationSec:0,updatedAt:new Date().toISOString()}];
  // 填充更多行让矩阵流更密
  const padded=[];
  while(padded.length<14){ filler.forEach(t=>padded.push(t)); }
  const rtabRows=padded.slice(0,14).map((t,i)=>mkMx(t,i,i>=filler.length)).join('');
  const prev=$('#rtab').dataset.sig||'';
  const sig=padded.slice(0,6).map(t=>t.shortId+(t.status||'')+(t.updatedAt||'')).join('|');
  if(prev!==sig){ $('#rtab').innerHTML = dupScrollHtml(rtabRows); $('#rtab').dataset.sig=sig; resetScroll('rtab'); }

  const failRate=total?failN/total:0;
  const hard=[
    ['processed_messages','≥0',String(s.processedMessages||0),(s.processedMessages||0)>=0],
    ['tasks_total','≥0',String(total),true],
    ['fail_rate','≤0.50',failRate.toFixed(3),failRate<=.5],
    ['avg_duration_sec','≤600',String(s.avgDurationSec||0),(s.avgDurationSec||0)<=600],
    ['lookback_minutes','cfg',String(s.lookbackMinutes||0),(s.lookbackMinutes||0)>0],
    ['cron','cfg',String(s.cron||'-'),true],
    ['base_branch','cfg',String(s.baseBranch||'main'),true],
    ['keywords','n',String((s.keywords||[]).length),true]
  ];
  const soft=[
    ['need_fix_yes','count',String(s.byNeedFix?.yes||0),true],
    ['need_fix_no','count',String(s.byNeedFix?.no||0),true],
    ['risk_high','count',String(s.byRisk?.high||0),(s.byRisk?.high||0)===0],
    ['risk_medium','count',String(s.byRisk?.medium||0),true],
    ['model','cfg',String(s.model||'-'),true],
    ['mr_opened','count',String(s.stats?.awaiting_review||0),true],
    ['mr_created','count',String(s.stats?.mr_created||0),true],
    ['analyzing','count',String(s.stats?.analyzing||0),true]
  ];
  const rulesHtml =
    '<div class="mx-hd"># HARD · config / sqlite</div>'+
    hard.map(r=>'<div class="mx-row colsR'+(r[3]?'':' bad')+'"><span class="nm">'+r[0]+'</span><span class="op">'+r[1]+'</span><span class="val">'+r[2]+'</span><span class="dot"></span></div>').join('')+
    '<div class="mx-hd"># SOFT · recent analysis</div>'+
    soft.map(r=>'<div class="mx-row colsR'+(r[3]?'':' bad')+'"><span class="nm">'+r[0]+'</span><span class="op">'+r[1]+'</span><span class="val">'+r[2]+'</span><span class="dot"></span></div>').join('');
  const rulesSig=hard.concat(soft).map(r=>r[0]+r[2]+r[3]).join('|');
  if(($('#rules').dataset.sig||'')!==rulesSig){ $('#rules').innerHTML=dupScrollHtml(rulesHtml); $('#rules').dataset.sig=rulesSig; resetScroll('rules'); }

  const chipOn = live ? (STATUS_CHIP[live.status]??-1) : (s.busy?0:-1);
  $('#chips').innerHTML=CHIP_LABELS.map((k,i)=>'<span class="'+(i===chipOn?'on':'')+'">'+k+'</span>').join('');

  $('#bar').textContent='Felix live · '+(s.busy?'tick·busy':'idle')+
    ' · tasks '+total+' · today '+dayTotal+
    ' · processed '+(s.processedMessages||0)+' · fail '+failN+
    ' · projects '+(s.projects||[]).length+
    ' · model '+(s.model||'-')+
    ' · '+((s.updatedAt||'').slice(11,19)||'');
  renderCards();
}

let busy=false;
async function pull(){
  if(busy) return; busy=true;
  try{
    const res=await fetch('/api/state',{cache:'no-store'});
    if(!res.ok) throw new Error('HTTP '+res.status);
    applyMetrics(await res.json());
  }catch(e){ $('#bar').textContent='Felix live · '+(e&&e.message?e.message:e); }
  finally{ busy=false; }
}

function tickClock(){
  const d=new Date();
  $('#clock').textContent=pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds());
}

let last=performance.now(), acc=0;
function frame(now){
  const dt=Math.min(0.05,(now-last)/1000); last=now; animT+=dt;
  acc-=dt; if(acc<=0){ acc=2.5; pull(); }
  // 顶卡 hist 仅在 applyMetrics/syncTopCards 推真实点；忙时微幅脉冲不造假趋势
  if((animT*3|0)!==((animT-dt)*3|0)){
    topCards.forEach(tc=>{ if(tc.busy) pushCardHist(tc, clamp(tc.prog + Math.sin(animT*6+tc.i)*0.04, 0.05, 1)); });
  }
  tickClock();
  renderCode(dt);
  tickScroll(dt);
  spiderStep(dt);
  drawStage(dt);
  drawFly(dt);
  drawScore();
  drawMatrixRain();
  drawSpiderLayer();
  drawCardCharts();
  requestAnimationFrame(frame);
}

buildCards();
renderCards();
bindScrolls();
nextCodeSet();
codeType.idx = 0; codeType.line = 0; codeType.col = 0; codeType.hold = 0; codeType.dirty = true;
pull();
requestAnimationFrame(frame);
})();
</script>
</body>
</html>`;
}
