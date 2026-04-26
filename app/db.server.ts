import Database from "better-sqlite3";
import { readFileSync } from "fs";
import { join } from "path";
import type { Ailment, Therapy, Agent } from "~/types";

let _db: Database.Database | null = null;

function getDb(): Database.Database {
  if (!_db) {
    const dbPath = process.env.DATABASE_URL ?? join(process.cwd(), "db/agentclinic.db");
    const schemaPath = join(process.cwd(), "db/schema.sql");

    let schema: string;
    try {
      schema = readFileSync(schemaPath, "utf-8");
    } catch {
      throw new Error(`Cannot read database schema at ${schemaPath}. Run the app from the project root.`);
    }

    try {
      _db = new Database(dbPath);
      _db.exec(schema);
    } catch (cause) {
      throw new Error(`Failed to open database at ${dbPath}: ${cause}`);
    }
  }
  return _db;
}

export function getAilments(): Ailment[] {
  return getDb().prepare("SELECT * FROM ailments ORDER BY name").all() as Ailment[];
}

export function getTherapies(): Therapy[] {
  return getDb().prepare("SELECT * FROM therapies ORDER BY name").all() as Therapy[];
}

export function getAgents(): Agent[] {
  return getDb()
    .prepare(
      `SELECT agents.id, agents.name, agents.type, ailments.name AS ailment_name
       FROM agents LEFT JOIN ailments ON agents.ailment_id = ailments.id
       ORDER BY agents.name`
    )
    .all() as Agent[];
}
