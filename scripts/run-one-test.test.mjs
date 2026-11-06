// @vitest-environment node
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "..");
const script = join(root, "scripts/run-one-test.mjs");

// The fixtures are real vitest files in a directory of their own, so that `npm test` never
// collects them. The script runs in that directory, as it runs in the project's root.
let directory;

beforeAll(() => {
  directory = mkdtempSync(join(tmpdir(), "run-one-test-fixture-"));
  symlinkSync(join(root, "node_modules"), join(directory, "node_modules"));
  mkdirSync(join(directory, "tests"));
  writeFileSync(
    join(directory, "tests/booking.test.mjs"),
    [
      'import { describe, expect, it } from "vitest";',
      'describe("booking", () => {',
      '  it("cancels a pending booking", () => expect(1).toBe(1));',
      '  it("cancels a pending booking with a refund", () => expect(1).toBe(1));',
      '  it("keeps a confirmed booking", () => expect(1).toBe(2));',
      "});",
    ].join("\n"),
  );
  writeFileSync(
    join(directory, "tests/broken.test.mjs"),
    'import { it } from "vitest";\nimport "./does-not-exist.mjs";\nit("never runs", () => {});\n',
  );
});

afterAll(() => {
  rmSync(directory, { recursive: true, force: true });
});

function runOne(file, pattern) {
  // A nested run must not see the outer run's worker settings.
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("VITEST")));
  return spawnSync(process.execPath, [script, file, pattern], {
    cwd: directory,
    env,
    encoding: "utf-8",
  });
}

describe("run-one-test", () => {
  it("exits 0 when exactly one test ran and it passed", () => {
    const result = runOne("tests/booking.test.mjs", "^booking cancels a pending booking$");
    expect(result.stdout).toContain("ok: booking cancels a pending booking");
    expect(result.status).toBe(0);
  });

  it("exits non-zero when the name selects no test, which vitest itself reports as success", () => {
    const result = runOne("tests/booking.test.mjs", "^booking no such test$");
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("0 ran");
  });

  it("exits non-zero when the pattern selects two tests", () => {
    const result = runOne("tests/booking.test.mjs", "^booking cancels a pending booking");
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("2 ran");
    expect(result.stderr).toContain("booking cancels a pending booking with a refund");
  });

  it("exits non-zero when the one test that ran failed", () => {
    const result = runOne("tests/booking.test.mjs", "^booking keeps a confirmed booking$");
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("did not pass");
  });

  it("exits non-zero when the test file fails to load", () => {
    const result = runOne("tests/broken.test.mjs", "^never runs$");
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("failed to load");
  });

  it("exits non-zero when the test file does not exist", () => {
    expect(runOne("tests/missing.test.mjs", "anything").status).toBe(1);
  });
});
