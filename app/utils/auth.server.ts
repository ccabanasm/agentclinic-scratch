import { createHash, timingSafeEqual } from "node:crypto";
import { createCookieSessionStorage, redirect } from "@remix-run/node";

// The development fallback is a public value, so production refuses to start without a real secret
// instead of signing session cookies anyone can forge.
function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set in production");
  }
  return "dev-secret-change-me";
}

const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: "staff_session",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 8, // 8 hours
    secrets: [sessionSecret()],
    secure: process.env.NODE_ENV === "production",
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
  // Hash both sides so the comparison takes the same time whatever the lengths.
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(match[1]), digest(expected));
}
