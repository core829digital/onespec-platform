// PostHog (analytics + session replay) and Sentry Replay: tracking under EU ePrivacy rules, so none of it is even downloaded until the visitor
// accepts the cookie banner. Loaded lazily by src/lib/monitoring.ts, never imported statically. The crash reports (Sentry itself) live in
// monitoring-init.ts and do not wait for consent.

import posthog from "posthog-js";
import { Sentry } from "./monitoring-init";

posthog.init("phc_Dde7GCKF62tJfjNst4dLUEPKhrLp3vatfBWFTqgZkhVN", {
  api_host: "https://us.i.posthog.com",
  defaults: "2026-05-30",
  person_profiles: "identified_only",
  capture_exceptions: true,
  debug: process.env.NODE_ENV === "development",
  // Nothing is captured until applyConsent(true) runs (the cookie banner calls it, and calls it again on every visit of someone who accepted).
  opt_out_capturing_by_default: true,
  // Input values (names, emails, phone numbers on lead/quote forms) stay
  // masked in session replay by default — this platform handles customer
  // PII, do not flip this off. Only the block/ignore classes below are
  // exceptions, and none are applied anywhere in the app yet.
  session_recording: {
    blockClass: "posthog-block",
    ignoreClass: "posthog-ignore",
  },
});

// `replayIntegration` ships in the separate `@sentry/replay` package, re-exported through `@sentry/nextjs` only along the "browser" export
// condition. Some bundler/runtime combinations resolve a different condition and leave it undefined: guard it, so a missing optional
// integration degrades instead of taking anything down.
if (typeof Sentry.replayIntegration === "function") Sentry.addIntegration(Sentry.replayIntegration());
// The official posthog-js <-> Sentry bridge: every Sentry error links to its PostHog session replay (and the other way round).
Sentry.addIntegration(posthog.sentryIntegration());

export { posthog };

/** The single switch that turns PostHog capture + Sentry Replay on or off. Plain crash reports (no replay) stay on regardless. */
export function applyConsent(granted: boolean) {
  if (granted) {
    posthog.opt_in_capturing();
    if (typeof Sentry.getReplay === "function") Sentry.getReplay()?.start();
  } else {
    posthog.opt_out_capturing();
    if (typeof Sentry.getReplay === "function") Sentry.getReplay()?.stop();
  }
}
