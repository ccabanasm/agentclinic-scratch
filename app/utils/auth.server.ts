import { createHash, timingSafeEqual } from "node:crypto";
import { createCookieSessionStorage, redirect } from "@remix-run/node";

// Only `development` and `test` are development environments.
function isDevelopmentEnv(): boolean {
  return process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test";
}

// The development fallback is a public value, so only `development` and `test` may use it; every
// other NODE_ENV (production, staging, unset) refuses to start without a real secret instead of
// signing session cookies anyone can forge. The same predicate decides `Secure` on the staff
// session cookie, so a process that starts without a fallback secret also sends it over HTTPS only.
function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret) return secret;
  if (isDevelopmentEnv()) {
    return "dev-secret-change-me";
  }
  throw new Error("SESSION_SECRET must be set unless NODE_ENV is development or test");
}

// Hash both sides so the comparison takes the same time whatever the lengths.
function safeEqual(a: string, b: string): boolean {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

// The staff login compares against STAFF_PASSWORD. Unset or empty, no password matches, so an
// empty submission never signs in.
export function isValidStaffPassword(password: unknown): boolean {
  const expected = process.env.STAFF_PASSWORD;
  if (!expected || typeof password !== "string") return false;
  return safeEqual(password, expected);
}

const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: "staff_session",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 8, // 8 hours
    secrets: [sessionSecret()],
    secure: !isDevelopmentEnv(),
  },
});

export async function requireStaffAuth(request: Request): Promise<void> {
  const session = await sessionStorage.getSession(request.headers.get("Cookie"));
  if (!session.get("staff")) throw redirect("/dashboard/login");
}

export async function createStaffSession(redirectTo: string): Promise<Response> {
  const session = await sessionStorage.getSession();
  session.set("staff", true);
  return redirect(redirectTo, {
    headers: { "Set-Cookie": await sessionStorage.commitSession(session) },
  });
}

export async function isStaffAuthenticated(request: Request): Promise<boolean> {
  const session = await sessionStorage.getSession(request.headers.get("Cookie"));
  return Boolean(session.get("staff"));
}

// The CSV export is fetched by an integration that cannot hold a session, so it sends the shared
// EXPORT_TOKEN as `Authorization: Bearer <token>`. Unset or empty, no request matches.
export function hasValidExportToken(request: Request): boolean {
  const expected = process.env.EXPORT_TOKEN;
  if (!expected) return false;
  const match = /^Bearer (.+)$/.exec(request.headers.get("Authorization") ?? "");
  if (!match) return false;
  return safeEqual(match[1], expected);
}
