// @vitest-environment node
import { action } from "~/routes/dashboard_.login";

function login(password?: string) {
  const body = new URLSearchParams(password === undefined ? {} : { password });
  const request = new Request("http://localhost/dashboard/login", { method: "POST", body });
  return action({ request, params: {}, context: {} });
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("staff login", () => {
  it("rejects an empty password when STAFF_PASSWORD is empty", async () => {
    vi.stubEnv("STAFF_PASSWORD", "");
    const result = await login("");
    expect(result).toEqual({ error: "Invalid password." });
  });

  it("rejects an empty password when STAFF_PASSWORD is unset", async () => {
    delete process.env.STAFF_PASSWORD;
    const result = await login("");
    expect(result).toEqual({ error: "Invalid password." });
  });

  it("rejects a missing password field when STAFF_PASSWORD is empty", async () => {
    vi.stubEnv("STAFF_PASSWORD", "");
    const result = await login();
    expect(result).toEqual({ error: "Invalid password." });
  });

  it("rejects a wrong password", async () => {
    vi.stubEnv("STAFF_PASSWORD", "right-password");
    const result = await login("wrong-password");
    expect(result).toEqual({ error: "Invalid password." });
  });

  it("redirects the right password to the dashboard with a session cookie", async () => {
    vi.stubEnv("STAFF_PASSWORD", "right-password");
    const response = (await login("right-password")) as Response;
    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe("/dashboard");
    expect(response.headers.get("Set-Cookie")).toMatch(/^staff_session=/);
  });
});
