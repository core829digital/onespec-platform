// Real initialization of Sentry (crash reports) on the client. Loaded lazily by src/lib/monitoring.ts, never imported statically.
// PostHog and Sentry Replay are NOT here: they are tracking, which needs the visitor's consent, so they live in monitoring-consent.ts and are
// downloaded only after "Accept" (about 400 KB less JavaScript for everyone who has not accepted).
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://fa57662b58693934150285ca8c3ee550@o4512095204868096.ingest.us.sentry.io/4512095210242048",
  environment: process.env.NODE_ENV,

  // Session replay and the PostHog bridge are added after consent (monitoring-consent.ts).

  // The wizard default (1 = 100%) traces every single page load/navigation —
  // fine while wiring this up, but on real traffic it burns through the
  // plan's event quota fast for no extra signal. Full rate stays in dev.
  // Visitors of a dealer's site (the embedded widget, the hosted page, the QR / installer pages) are not our users: no performance
  // traces for them. Crash reports (no user content) stay on, as documented below.
  tracesSampler: ({ name, normalizedRequest }) => {
    const path = (() => {
      try {
        return normalizedRequest?.url ? new URL(normalizedRequest.url).pathname : typeof location !== "undefined" ? location.pathname : name;
      } catch {
        return name;
      }
    })();
    if (/^\/(w|c|demo|f|i|k)\//.test(path ?? "")) return 0;
    return process.env.NODE_ENV === "production" ? 0.2 : 1;
  },

  // Replay is session-recording, not bare error capture, so it is not even
  // loaded until the visitor opts in — see monitoring-consent.ts.
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate: 0,

  // Known-harmless noise, not caused by this app's code: Vercel's legacy
  // auto-injected web-vitals script (`reportAllChanges`) throws this when
  // Speed Insights double-instruments a page — cosmetic, well documented,
  // fixed only by disabling Web Analytics auto-injection in the Vercel
  // project dashboard, not by anything Sentry can capture here. Without
  // this filter every affected pageview reports it as a real client error.
  ignoreErrors: [/Cannot read properties of undefined \(reading 'startTime'\)/],

  dataCollection: {
    // To disable sending user data and HTTP bodies, uncomment the lines below. For more info visit:
    // https://docs.sentry.io/platforms/javascript/guides/nextjs/configuration/options/#dataCollection
    // userInfo: false,
    // httpBodies: [],
  },
});

export { Sentry };
