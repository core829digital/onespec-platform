// Performance sweep of the LOGGED-IN platform on the production build, as an older tablet would run it: every page of the app, CPU slowed
// down 4x and a 4G-class network, in a real Chromium. Per page it reports what the customer pays for: JavaScript sent (compressed), requests,
// first and largest paint, layout shifts, long tasks (the time the page cannot react to a finger), and the memory of the page.
//
//   1. build with NEXT_PUBLIC_CONVEX_URL=http://localhost:3210 and start it (`next start -p 3100`);   2. node e2e/perf-sweep.mjs
//
// Environment: APP_URL, PLAYWRIGHT_MODULE, PLAYWRIGHT_CHROMIUM, PERF_CPU (default 4), PERF_REPORT (markdown path), PERF_ROUTES (comma list).
// It fails (exit 1) only on the budgets below, which are deliberately generous: they catch a page that became heavy, not noise.
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { startBackend } from "./backend.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE ?? "playwright");

const APP = process.env.APP_URL ?? "http://localhost:3100";
const CPU = Number(process.env.PERF_CPU ?? 4);
const THIRD_PARTY = /posthog\.com|sentry\.io|vercel-scripts|vercel-insights|googleapis\.com|gstatic\.com|challenges\.cloudflare/;

const ROUTES = (process.env.PERF_ROUTES ?? [
  "/app/dashboard", "/app/quotes", "/app/quotes/new", "/app/requests", "/app/clients", "/app/pipeline", "/app/cantieri", "/app/configurators",
  "/app/showroom", "/app/render-3d", "/app/supply", "/app/logistics", "/app/inspections", "/app/installations", "/app/passports", "/app/surveys",
  "/app/leads", "/app/analytics", "/app/notifications", "/app/support", "/app/account", "/app/account/billing", "/app/account/team",
  "/app/account/company", "/app/account/referral",
].join(",")).split(",");

/** Budgets with the slowed-down CPU: a page over one of them is reported as a failure. */
const BUDGET = { jsKb: 900, lcpMs: 4500, longTaskMs: 1800, clsx1000: 120 };

const probe = () => {
  window.__perf = { lcp: 0, cls: 0, long: 0, longCount: 0, fcp: 0, shifts: [] };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__perf.cls += e.value; window.__perf.shifts.push({ at: Math.round(e.startTime), v: Math.round(e.value * 1000) / 1000, nodes: (e.sources ?? []).slice(0, 3).map((x) => `${x.node?.nodeName ?? "?"}.${String(x.node?.className ?? "").slice(0, 50)} ${Math.round(x.previousRect.y)}->${Math.round(x.currentRect.y)} h${Math.round(x.currentRect.height)}`) }); } }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__perf.long += Math.max(0, e.duration - 50); window.__perf.longCount++; } }).observe({ type: "longtask", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === "first-contentful-paint") window.__perf.fcp = e.startTime; }).observe({ type: "paint", buffered: true });
};

async function measure(context, path) {
  const page = await context.newPage();
  await page.addInitScript(probe);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 60, downloadThroughput: (9 * 1024 * 1024) / 8, uploadThroughput: (3 * 1024 * 1024) / 8 });
  let js = 0;
  let all = 0;
  let requests = 0;
  const types = new Map();
  cdp.on("Network.responseReceived", (e) => types.set(e.requestId, e.type));
  cdp.on("Network.loadingFinished", (e) => {
    requests++;
    all += e.encodedDataLength;
    if (types.get(e.requestId) === "Script") js += e.encodedDataLength;
  });
  const started = Date.now();
  await page.goto(`${APP}/it${path}`, { waitUntil: "load", timeout: 120_000 });
  // The data arrives over the websocket after the load event: give it time to settle, as a customer would wait.
  await page.waitForTimeout(4000);
  const m = await page.evaluate(() => ({ ...window.__perf, heapMb: (performance.memory?.usedJSHeapSize ?? 0) / 1048576, dom: document.getElementsByTagName("*").length }));
  const out = { shifts: m.shifts, path, ms: Date.now() - started, jsKb: Math.round(js / 1024), totalKb: Math.round(all / 1024), requests, fcp: Math.round(m.fcp), lcp: Math.round(m.lcp), cls: Math.round(m.cls * 1000) / 1000, longMs: Math.round(m.long), longCount: m.longCount, heapMb: Math.round(m.heapMb), dom: m.dom };
  await page.close();
  return out;
}

async function main() {
  const backend = await startBackend({ seedFile: "e2e-seed.json", port: process.env.E2E_BACKEND_PORT ?? "3210" });
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM, args: ["--no-sandbox"] });
  const rows = [];
  try {
    const host = new URL(APP).hostname;
    const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, locale: "it-IT" });
    await context.addCookies([
      { name: "__convexAuthJWT", value: backend.seed.owner.token, domain: host, path: "/" },
      { name: "__convexAuthRefreshToken", value: backend.seed.owner.refresh, domain: host, path: "/" },
      { name: "onespec-locale", value: "it", domain: host, path: "/" },
      { name: "os_splash", value: "off", domain: host, path: "/" },
    ]);
    await context.addInitScript(() => { try { localStorage.setItem("onespec-cookie-consent", "denied"); } catch { /* blocked */ } });
    await context.route(THIRD_PARTY, (r) => r.abort());
    // A first, unmeasured visit fills the server and browser caches (a cold compile is not what a customer sees every time).
    await measure(context, "/app/dashboard");
    for (const r of ROUTES) {
      try {
        rows.push(await measure(context, r));
      } catch (e) {
        rows.push({ path: r, error: String(e.message).split("\n")[0] });
      }
    }
  } finally {
    await browser.close();
    backend.stop();
  }
  const head = "| Page | JS KB | Total KB | Req | FCP ms | LCP ms | CLS | Long-task ms (n) | Heap MB | DOM |\n|---|---|---|---|---|---|---|---|---|---|";
  const lines = rows.map((r) => (r.error ? `| ${r.path} | ERROR ${r.error} |` : `| ${r.path} | ${r.jsKb} | ${r.totalKb} | ${r.requests} | ${r.fcp} | ${r.lcp} | ${r.cls} | ${r.longMs} (${r.longCount}) | ${r.heapMb} | ${r.dom} |`));
  const report = `Performance sweep · CPU x${CPU} · 9 Mbit/s, 60 ms\n\n${head}\n${lines.join("\n")}\n`;
  console.log(report);
  if (process.env.PERF_SHIFTS) for (const r of rows) if (r.shifts?.length) console.log(r.path, JSON.stringify(r.shifts));
  if (process.env.PERF_REPORT) writeFileSync(process.env.PERF_REPORT, report);
  const bad = rows.filter((r) => r.error || r.jsKb > BUDGET.jsKb || r.lcp > BUDGET.lcpMs || r.longMs > BUDGET.longTaskMs || r.cls * 1000 > BUDGET.clsx1000);
  if (bad.length) {
    console.log(`OVER BUDGET: ${bad.map((r) => r.path).join(", ")}`);
    process.exit(1);
  }
  console.log("PERFORMANCE SWEEP PASSED");
}

main().catch((e) => { console.error(e); process.exit(1); });
