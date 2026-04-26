import { createCookieSessionStorage, redirect } from "@remix-run/node";

const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: "staff_session",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 8, // 8 hours
    secrets: [process.env.SESSION_SECRET ?? "dev-secret-change-me"],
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
