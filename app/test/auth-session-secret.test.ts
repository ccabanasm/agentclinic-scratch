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

  it("refuses to load under an unknown NODE_ENV without SESSION_SECRET", async () => {
    vi.stubEnv("NODE_ENV", "staging");
    delete process.env.SESSION_SECRET;
    await expect(import("~/utils/auth.server")).rejects.toThrow(/SESSION_SECRET/);
  });

  it("refuses to load when NODE_ENV is unset without SESSION_SECRET", async () => {
    vi.stubEnv("NODE_ENV", undefined);
    delete process.env.SESSION_SECRET;
    await expect(import("~/utils/auth.server")).rejects.toThrow(/SESSION_SECRET/);
  });

  it.each(["development", "test"])("falls back to the development secret when NODE_ENV is %s", async (env) => {
    vi.stubEnv("NODE_ENV", env);
    delete process.env.SESSION_SECRET;
    const { createStaffSession, isStaffAuthenticated } = await import("~/utils/auth.server");
    const response = await createStaffSession("/dashboard");
    const cookie = (response.headers.get("Set-Cookie") ?? "").split(";")[0];
    const request = new Request("http://localhost/dashboard", { headers: { Cookie: cookie } });
    expect(await isStaffAuthenticated(request)).toBe(true);
  });
});

describe("staff session cookie", () => {
  const secure = /;\s*Secure\s*(;|$)/;

  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  async function issuedCookie(): Promise<string> {
    const { createStaffSession } = await import("~/utils/auth.server");
    const response = await createStaffSession("/dashboard");
    return response.headers.get("Set-Cookie") ?? "";
  }

  it("is Secure when NODE_ENV is production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SESSION_SECRET", "a-real-secret");
    expect(await issuedCookie()).toMatch(secure);
  });

  it("is Secure when NODE_ENV is staging", async () => {
    vi.stubEnv("NODE_ENV", "staging");
    vi.stubEnv("SESSION_SECRET", "a-real-secret");
    expect(await issuedCookie()).toMatch(secure);
  });

  it("is Secure when NODE_ENV is unset", async () => {
    vi.stubEnv("NODE_ENV", undefined);
    vi.stubEnv("SESSION_SECRET", "a-real-secret");
    expect(await issuedCookie()).toMatch(secure);
  });

  it("is not Secure when NODE_ENV is development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    delete process.env.SESSION_SECRET;
    const cookie = await issuedCookie();
    expect(cookie).not.toMatch(secure);
    expect(cookie.startsWith("staff_session=")).toBe(true);
    expect(cookie).toContain("HttpOnly");
  });

  it("is not Secure when NODE_ENV is test", async () => {
    vi.stubEnv("NODE_ENV", "test");
    delete process.env.SESSION_SECRET;
    const cookie = await issuedCookie();
    expect(cookie).not.toMatch(secure);
    expect(cookie.startsWith("staff_session=")).toBe(true);
    expect(cookie).toContain("HttpOnly");
  });
});
