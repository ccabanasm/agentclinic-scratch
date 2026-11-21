// @vitest-environment node
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

function read(file: string): string[] {
  return readFileSync(join(process.cwd(), file), "utf8").split(/\r?\n/);
}

function valuesOf(name: string): string[] {
  const assignment = new RegExp(`^\\s*(?:export\\s+)?${name}\\s*=(.*)$`);
  return read(".env.example").flatMap((line) => {
    const match = assignment.exec(line);
    return match ? [match[1].trim().replace(/^(["'])\1$/, "")] : [];
  });
}

function git(...args: string[]): number {
  try {
    execFileSync("git", args, { cwd: process.cwd(), stdio: "ignore" });
    return 0;
  } catch (error) {
    return (error as { status: number | null }).status ?? -1;
  }
}

describe("env example", () => {
  it.each(["STAFF_PASSWORD", "SESSION_SECRET", "EXPORT_TOKEN"])("%s is listed with no value", (name) => {
    expect(valuesOf(name)).toEqual([""]);
  });

  it("real env file is git-ignored", () => {
    expect(() => execFileSync("git", ["check-ignore", "-q", ".env"], { cwd: process.cwd() })).not.toThrow();
  });

  it("gitignore has a rule for the real env file", () => {
    const rules = read(".gitignore").map((line) => line.trim());
    expect(rules.some((rule) => rule === ".env" || rule === "/.env")).toBe(true);
  });

  it("example env file is not ignored by any gitignore rule", () => {
    expect(git("check-ignore", "--no-index", "-q", ".env.example")).toBe(1);
  });

  it("example env file is tracked by git", () => {
    expect(git("ls-files", "--error-unmatch", ".env.example")).toBe(0);
  });
});
