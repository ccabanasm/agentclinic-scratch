// @vitest-environment node

describe("session secret", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("refuses to load in production without SESSION_SECRET", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SESSION_SECRET", "");
    await expect(import("~/utils/auth.server")).rejects.toThrow(/SESSION_SECRET/);
  });

  it("refuses to load in production when SESSION_SECRET is unset", async () => {
    vi.stubEnv("NODE_ENV", "production");
    delete process.env.SESSION_SECRET;
    await expect(import("~/utils/auth.server")).rejects.toThrow(/SESSION_SECRET/);
  });

  it("loads in production with SESSION_SECRET and rejects a cookie signed with the development fallback", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SESSION_SECRET", "a-real-secret");
    const { createCookieSessionStorage } = await import("@remix-run/node");
    const forger = createCookieSessionStorage({
      cookie: { name: "staff_session", secrets: ["dev-secret-change-me"] },
    });
    const forged = await forger.getSession();
    forged.set("staff", true);
    const cookie = (await forger.commitSession(forged)).split(";")[0];

    const { isStaffAuthenticated } = await import("~/utils/auth.server");
    const request = new Request("http://localhost/dashboard", { headers: { Cookie: cookie } });
    expect(await isStaffAuthenticated(request)).toBe(false);
  });

  it("falls back to the development secret outside production", async () => {
    vi.stubEnv("NODE_ENV", "test");
    delete process.env.SESSION_SECRET;
    const { createStaffSession, isStaffAuthenticated } = await import("~/utils/auth.server");
    const response = await createStaffSession("/dashboard");
    const cookie = (response.headers.get("Set-Cookie") ?? "").split(";")[0];
    const request = new Request("http://localhost/dashboard", { headers: { Cookie: cookie } });
    expect(await isStaffAuthenticated(request)).toBe(true);
  });
});
