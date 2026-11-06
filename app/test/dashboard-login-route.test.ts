// @vitest-environment node
import { readdirSync } from "node:fs";
import { join } from "node:path";

it("staff login route is not nested under the dashboard route", () => {
  const files = readdirSync(join(process.cwd(), "app", "routes"));
  expect(files).toContain("dashboard_.login.tsx");
  expect(files).not.toContain("dashboard.login.tsx");
});
