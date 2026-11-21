// @vitest-environment node
import { readdirSync } from "node:fs";
import { join } from "node:path";

it("staff login route is not nested under the dashboard route", () => {
  const files = readdirSync(join(process.cwd(), "app", "routes"));
  expect(files).toContain("dashboard_.login.tsx");
  expect(files).not.toContain("dashboard.login.tsx");
});

import type { LoaderFunctionArgs } from "@remix-run/node";
import { loader } from "~/routes/dashboard_.login";
import { createStaffSession } from "~/utils/auth.server";

function callLoader(headers: Record<string, string> = {}) {
  return (loader as (args: LoaderFunctionArgs) => Promise<Response | null>)({
    request: new Request("http://localhost/dashboard/login", { headers }),
    params: {},
    context: {},
  });
}

describe("staff login loader", () => {
  it("lets a visitor with no cookie see the login page", async () => {
    expect(await callLoader()).toBeNull();
  });

  it("sends a signed-in staff member on to the dashboard", async () => {
    const cookie = (await createStaffSession("/dashboard")).headers.get("Set-Cookie")!.split(";")[0];
    const result = await callLoader({ Cookie: cookie });
    expect(result).toBeInstanceOf(Response);
    expect(result!.status).toBe(302);
    expect(result!.headers.get("Location")).toBe("/dashboard");
  });
});
