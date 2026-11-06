// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";

const lines = readFileSync(join(process.cwd(), ".env.example"), "utf8").split("\n");

function valueOf(name: string): string | undefined {
  const line = lines.find((l) => l.startsWith(`${name}=`));
  return line?.slice(name.length + 1).trim();
}

describe("env example", () => {
  it.each(["STAFF_PASSWORD", "SESSION_SECRET", "EXPORT_TOKEN"])("%s is listed with no value", (name) => {
    expect(valueOf(name)).toBe("");
  });
});
