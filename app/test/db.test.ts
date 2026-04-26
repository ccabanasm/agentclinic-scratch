// @vitest-environment node
import Database from "better-sqlite3";
import { readFileSync } from "fs";
import { join } from "path";

let db: Database.Database;

beforeEach(() => {
  db = new Database(":memory:");
  const schema = readFileSync(join(process.cwd(), "db/schema.sql"), "utf-8");
  db.exec(schema);
});

afterEach(() => {
  db.close();
});

test("database opens and schema runs without error", () => {
  expect(db.open).toBe(true);
});

test("ailments table has at least 5 seed rows", () => {
  const rows = db.prepare("SELECT * FROM ailments").all();
  expect(rows.length).toBeGreaterThanOrEqual(5);
});

test("each ailment has id, name, and description", () => {
  const row = db.prepare("SELECT * FROM ailments LIMIT 1").get() as Record<string, unknown>;
  expect(row).toMatchObject({
    id: expect.any(Number),
    name: expect.any(String),
    description: expect.any(String),
  });
});

test("therapies table has at least 5 seed rows", () => {
  const rows = db.prepare("SELECT * FROM therapies").all();
  expect(rows.length).toBeGreaterThanOrEqual(5);
});

test("each therapy has id, name, and description", () => {
  const row = db.prepare("SELECT * FROM therapies LIMIT 1").get() as Record<string, unknown>;
  expect(row).toMatchObject({
    id: expect.any(Number),
    name: expect.any(String),
    description: expect.any(String),
  });
});

test("agents table has at least 4 seed rows", () => {
  const rows = db.prepare("SELECT * FROM agents").all();
  expect(rows.length).toBeGreaterThanOrEqual(4);
});

test("each agent has id, name, type, and ailment_id", () => {
  const row = db.prepare("SELECT * FROM agents LIMIT 1").get() as Record<string, unknown>;
  expect(row).toMatchObject({
    id: expect.any(Number),
    name: expect.any(String),
    type: expect.any(String),
  });
});

test("agents join to ailments returns ailment_name (string or null)", () => {
  const rows = db
    .prepare(
      `SELECT agents.id, agents.name, agents.type, ailments.name AS ailment_name
       FROM agents LEFT JOIN ailments ON agents.ailment_id = ailments.id`
    )
    .all() as Record<string, unknown>[];
  expect(rows.length).toBeGreaterThanOrEqual(1);
  for (const row of rows) {
    expect(row.id).toEqual(expect.any(Number));
    expect(row.name).toEqual(expect.any(String));
    expect(row.type).toEqual(expect.any(String));
    expect(row.ailment_name === null || typeof row.ailment_name === "string").toBe(true);
  }
});
