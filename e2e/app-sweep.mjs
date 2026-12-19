// Sweep of the LOGGED-IN pages of the production build, light and dark, desktop and phone, in a real browser (the stand-in backend of
// e2e/app-flows.mjs: the real functions on convex-test, with seeded data). Per page it fails on: a console error or page error, a 5xx of the
// app itself, a page wider than the screen, and accessibility violations rated "critical" or "serious" by axe-core.
//
//   1. build with NEXT_PUBLIC_CONVEX_URL=http://localhost:3210 and start it (`next start -p 3100`);   2. node e2e/app-sweep.mjs
//
// Environment: APP_URL, PLAYWRIGHT_MODULE, PLAYWRIGHT_CHROMIUM, SWEEP_ROUTES (comma list), SWEEP_REPORT (markdown path).
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { startBackend } from "./backend.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const APP = process.env.APP_URL ?? "http://localhost:3100";
const THIRD_PARTY = /posthog\.com|sentry\.io|vercel-scripts|vercel-insights|googleapis\.com|gstatic\.com|challenges\.cloudflare/;
const NOISE = /\/monitoring(\?|$)|\/_vercel\/|_rsc=/;

const ROUTES = (process.env.SWEEP_ROUTES ?? [
  "/app/dashboard", "/app/quotes", "/app/quotes/new", "/app/requests", "/app/clients", "/app/pipeline", "/app/cantieri", "/app/configurators",
  "/app/showroom", "/app/supply", "/app/logistics", "/app/inspections", "/app/installations", "/app/passports", "/app/surveys", "/app/leads",
  "/app/analytics", "/app/notifications", "/app/support", "/app/account", "/app/account/billing", "/app/account/team", "/app/account/company",
  "/app/account/referral", "/app/account/dpa", "/app/admin", "/app/admin/billing-health", "/app/admin/support", "/app/admin/support/stats",
  "/app/admin/support/replies", "/app/admin/support/contacts", "/app/admin/referrals",
].join(",")).split(",");

const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const SCREENS = { desktop: { width: 1280, height: 900 }, phone: { width: 390, height: 844, isMobile: true, hasTouch: true } };

async function main() {
  const backend = await startBackend({ seedFile: "e2e-seed.json", port: process.env.E2E_BACKEND_PORT ?? "3210" });
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM, args: ["--no-sandbox"] });
  const results = [];
  try {
    const host = new URL(APP).hostname;
    for (const [screenName, screen] of Object.entries(SCREENS)) {
      for (const theme of ["light", "dark"]) {
        const context = await browser.newContext({ viewport: { width: screen.width, height: screen.height }, isMobile: screen.isMobile, hasTouch: screen.hasTouch, locale: "it-IT", colorScheme: theme });
        await context.addCookies([
          { name: "__convexAuthJWT", value: backend.seed.owner.token, domain: host, path: "/" },
          { name: "__convexAuthRefreshToken", value: backend.seed.owner.refresh, domain: host, path: "/" },
          { name: "onespec-locale", value: "it", domain: host, path: "/" },
          { name: "os_splash", value: "off", domain: host, path: "/" },
        ]);
        await context.addInitScript((t) => { try { localStorage.setItem("onespec-cookie-consent", "denied"); localStorage.setItem("theme", t); } catch { /* blocked */ } }, theme);
        await context.route(THIRD_PARTY, (r) => r.abort());
        for (const route of ROUTES) {
          const page = await context.newPage();
          const problems = [];
          page.on("console", (m) => {
            if (m.type() !== "error") return;
            const where = m.location().url ?? "";
            if (/Failed to load resource/.test(m.text()) && (THIRD_PARTY.test(where) || NOISE.test(where))) return;
            if (/speed-insights|_vercel\/insights/.test(m.text())) return;
            problems.push(`console: ${m.text().slice(0, 200)}`);
          });
          page.on("pageerror", (e) => problems.push(`pageerror: ${String(e.message).slice(0, 200)}`));
          page.on("response", (r) => { if (r.status() >= 500 && r.url().startsWith(APP) && !NOISE.test(r.url())) problems.push(`HTTP ${r.status()} ${r.url().slice(0, 100)}`); });
          let status = 0;
          try {
            const resp = await page.goto(`${APP}/it${route}`, { waitUntil: "load", timeout: 60_000 });
            status = resp?.status() ?? 0;
            await page.waitForTimeout(2500);
            const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
            if (wide > 1) problems.push(`wider than the screen by ${wide}px`);
            await page.evaluate(axeSource);
            const violations = await page.evaluate(async () => (await axe.run(document, { resultTypes: ["violations"] })).violations.filter((v) => v.impact === "critical" || v.impact === "serious").map((v) => `${v.id}(${v.nodes.length}): ${v.nodes[0].html.slice(0, 80)}`));
            for (const v of violations) problems.push(`a11y ${v}`);
          } catch (e) {
            problems.push(`failed: ${String(e.message).split("\n")[0]}`);
          }
          results.push({ route, screen: screenName, theme, status, problems });
          await page.close();
        }
        await context.close();
      }
    }
  } finally {
    await browser.close();
    backend.stop();
  }
  const bad = results.filter((r) => r.problems.length > 0 || r.status >= 400);
  const lines = bad.map((r) => `- ${r.screen}/${r.theme} ${r.route} [${r.status}]\n    ${r.problems.join("\n    ")}`);
  const report = `App sweep: ${results.length} page loads, ${bad.length} with problems\n\n${lines.join("\n") || "none"}\n`;
  console.log(report);
  if (process.env.SWEEP_REPORT) writeFileSync(process.env.SWEEP_REPORT, report);
  if (bad.length) process.exit(1);
  console.log("APP SWEEP PASSED");
}

main().catch((e) => { console.error(e); process.exit(1); });
