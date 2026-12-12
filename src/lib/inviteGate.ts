/**
 * Invite-only deployment: with `INVITE_ONLY=1` (and Clerk's keys), every page and API route needs a
 * signed-in account, and Clerk's restricted sign-up mode decides who can have one. So "signed in"
 * means "invited", and nobody else reaches a route that spends model money.
 *
 * Open without an account: signing in itself, the privacy page, the offline page, a shared trip
 * (`/s/<token>` renders a standalone document) and its API, Clerk's webhook, the analytics consent
 * calls the sign-in page can make, and static files (anything whose last segment has a dot).
 */
const OPEN_PREFIXES = [
  "/signin",
  "/sso-callback",
  "/privacy",
  "/offline",
  "/s/",
  "/api/shared/",
  "/api/webhooks/",
  "/api/analytics/",
  "/opengraph-image",
  "/icon",
  "/apple-icon",
];

export function inviteOnly(env: Record<string, string | undefined> = process.env): boolean {
  return env.INVITE_ONLY === "1";
}

/** What a request gets under the invite gate: through, a 401 (API), or sent to sign in (a page). */
export function inviteGate(pathname: string, signedIn: boolean): "open" | "401" | "signin" {
  if (signedIn) return "open";
  if (OPEN_PREFIXES.some((p) => pathname.startsWith(p))) return "open";
  if (pathname.split("/").pop()?.includes(".")) return "open";
  return pathname.startsWith("/api/") ? "401" : "signin";
}
