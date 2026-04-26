import Database from "better-sqlite3";
import { readFileSync } from "fs";
import { join } from "path";
import type { Ailment, Therapy, Agent, BookingDetail, BookingStatus } from "~/types";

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

export function createBooking(data: {
  agentId: number;
  ailmentId: number;
  therapyId: number;
  appointmentAt: string;
}): number {
  const result = getDb()
    .prepare(
      `INSERT INTO bookings (agent_id, ailment_id, therapy_id, appointment_at)
       VALUES (?, ?, ?, ?)`
    )
    .run(data.agentId, data.ailmentId, data.therapyId, data.appointmentAt);
  return result.lastInsertRowid as number;
}

export function getBookingById(id: number): BookingDetail | null {
  return (
    getDb()
      .prepare(
        `SELECT bookings.id,
                agents.name   AS agent_name,
                ailments.name AS ailment_name,
                therapies.name AS therapy_name,
                bookings.appointment_at,
                bookings.status
         FROM bookings
         JOIN agents    ON bookings.agent_id   = agents.id
         JOIN ailments  ON bookings.ailment_id  = ailments.id
         JOIN therapies ON bookings.therapy_id  = therapies.id
         WHERE bookings.id = ?`
      )
      .get(id) as BookingDetail | null
  );
}

export function getAllBookings(): BookingDetail[] {
  return getDb()
    .prepare(
      `SELECT bookings.id,
              agents.name    AS agent_name,
              ailments.name  AS ailment_name,
              therapies.name AS therapy_name,
              bookings.appointment_at,
              bookings.status
       FROM bookings
       JOIN agents    ON bookings.agent_id   = agents.id
       JOIN ailments  ON bookings.ailment_id  = ailments.id
       JOIN therapies ON bookings.therapy_id  = therapies.id
       ORDER BY bookings.appointment_at ASC`
    )
    .all() as BookingDetail[];
}

const VALID_TRANSITIONS: Record<BookingStatus, BookingStatus | null> = {
  pending: "confirmed",
  confirmed: "complete",
  complete: null,
};

export function updateBookingStatus(id: number, newStatus: BookingStatus): void {
  const row = getDb()
    .prepare("SELECT status FROM bookings WHERE id = ?")
    .get(id) as { status: BookingStatus } | undefined;

  if (!row) throw new Error(`Booking ${id} not found`);

  const allowed = VALID_TRANSITIONS[row.status];
  if (allowed !== newStatus) {
    throw new Error(
      `Invalid transition: ${row.status} → ${newStatus}. Allowed: ${row.status} → ${allowed ?? "(terminal)"}`
    );
  }

  getDb().prepare("UPDATE bookings SET status = ? WHERE id = ?").run(newStatus, id);
}

export function getBookingsByAgentId(agentId: number): BookingDetail[] {
  return getDb()
    .prepare(
      `SELECT bookings.id,
              agents.name    AS agent_name,
              ailments.name  AS ailment_name,
              therapies.name AS therapy_name,
              bookings.appointment_at,
              bookings.status
       FROM bookings
       JOIN agents    ON bookings.agent_id   = agents.id
       JOIN ailments  ON bookings.ailment_id  = ailments.id
       JOIN therapies ON bookings.therapy_id  = therapies.id
       WHERE bookings.agent_id = ?
       ORDER BY bookings.appointment_at ASC`
    )
    .all(agentId) as BookingDetail[];
}
