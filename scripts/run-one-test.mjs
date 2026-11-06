// Run one named test and fail unless exactly that one test ran and passed.
//
//   node scripts/run-one-test.mjs <test file> <name pattern>
//
// `vitest run <file> -t <pattern>` exits 0 when the pattern selects nothing (it reports the tests
// as skipped), and when the pattern selects two tests it runs both. A check that a fix makes one
// test pass needs neither, so this script reads vitest's JSON report and counts the tests that ran.
// It exits 0 only when one test ran and it passed; any other outcome, including a test file that
// fails to load, exits 1 and says why.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import process from "node:process";

const [file, pattern, ...extra] = process.argv.slice(2);
if (!file || pattern === undefined || extra.length > 0) {
  console.error("usage: node scripts/run-one-test.mjs <test file> <name pattern>");
  process.exit(2);
}

const vitest = join(
  dirname(createRequire(import.meta.url).resolve("vitest/package.json")),
  "vitest.mjs",
);
const directory = mkdtempSync(join(tmpdir(), "run-one-test-"));
const reportPath = join(directory, "report.json");

let report;
try {
  const run = spawnSync(
    process.execPath,
    [vitest, "run", file, "-t", pattern, "--reporter=json", `--outputFile=${reportPath}`],
    { stdio: ["ignore", "inherit", "inherit"] },
  );
  try {
    report = JSON.parse(readFileSync(reportPath, "utf-8"));
  } catch {
    fail(`vitest wrote no report (exit status ${run.status}) for ${file}`);
  }
} finally {
  rmSync(directory, { recursive: true, force: true });
}

const ran = report.testResults
  .flatMap((result) => result.assertionResults)
  .filter((test) => test.status === "passed" || test.status === "failed");
const unloaded = report.testResults.filter(
  (result) => result.status === "failed" && result.assertionResults.length === 0,
);

if (unloaded.length > 0) {
  fail(`${file} failed to load: ${unloaded.map((result) => result.message).join("; ")}`);
}
if (ran.length !== 1) {
  const names = ran.map((test) => `\n  ${test.fullName}`).join("");
  fail(`expected exactly one test to run for ${JSON.stringify(pattern)}, ${ran.length} ran${names}`);
}
if (ran[0].status !== "passed") {
  fail(`${JSON.stringify(ran[0].fullName)} did not pass`);
}
console.log(`ok: ${ran[0].fullName}`);

function fail(message) {
  console.error(`run-one-test: ${message}`);
  process.exit(1);
}
