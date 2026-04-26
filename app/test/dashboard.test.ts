// @vitest-environment node
import Database from "better-sqlite3";
import { readFileSync } from "fs";
import { join } from "path";
import type { BookingDetail, BookingStatus } from "~/types";

let db: Database.Database;

beforeEach(() => {
  db = new Database(":memory:");
  const schema = readFileSync(join(process.cwd(), "db/schema.sql"), "utf-8");
  db.exec(schema);
});

afterEach(() => {
  db.close();
});

function getFirstIds() {
  const agent = db.prepare("SELECT id FROM agents LIMIT 1").get() as { id: number };
  const ailment = db.prepare("SELECT id FROM ailments LIMIT 1").get() as { id: number };
  const therapy = db.prepare("SELECT id FROM therapies LIMIT 1").get() as { id: number };
  return { agentId: agent.id, ailmentId: ailment.id, therapyId: therapy.id };
}

function insertBooking(overrides: Partial<{ agentId: number; ailmentId: number; therapyId: number; appointmentAt: string }> = {}): number {
  const { agentId, ailmentId, therapyId } = getFirstIds();
  const result = db
    .prepare("INSERT INTO bookings (agent_id, ailment_id, therapy_id, appointment_at) VALUES (?, ?, ?, ?)")
    .run(
      overrides.agentId ?? agentId,
      overrides.ailmentId ?? ailmentId,
      overrides.therapyId ?? therapyId,
      overrides.appointmentAt ?? "2026-05-01T14:00"
    );
  return result.lastInsertRowid as number;
}

function getAllBookings(): BookingDetail[] {
  return db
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

function updateBookingStatus(id: number, newStatus: BookingStatus): void {
  const row = db.prepare("SELECT status FROM bookings WHERE id = ?").get(id) as { status: BookingStatus } | undefined;
  if (!row) throw new Error(`Booking ${id} not found`);
  const allowed = VALID_TRANSITIONS[row.status];
  if (allowed !== newStatus) {
    throw new Error(`Invalid transition: ${row.status} → ${newStatus}`);
  }
  db.prepare("UPDATE bookings SET status = ? WHERE id = ?").run(newStatus, id);
}

// --- getAllBookings ---

test("getAllBookings returns bookings with joined names", () => {
  insertBooking();
  const results = getAllBookings();
  expect(results).toHaveLength(1);
  expect(results[0]).toMatchObject({
    id: expect.any(Number),
    agent_name: expect.any(String),
    ailment_name: expect.any(String),
    therapy_name: expect.any(String),
    appointment_at: "2026-05-01T14:00",
    status: "pending",
  });
});

test("getAllBookings returns empty array when no bookings", () => {
  expect(getAllBookings()).toHaveLength(0);
});

// --- updateBookingStatus ---

test("updateBookingStatus advances pending → confirmed", () => {
  const id = insertBooking();
  updateBookingStatus(id, "confirmed");
  const row = db.prepare("SELECT status FROM bookings WHERE id = ?").get(id) as { status: string };
  expect(row.status).toBe("confirmed");
});

test("updateBookingStatus advances confirmed → complete", () => {
  const id = insertBooking();
  db.prepare("UPDATE bookings SET status = 'confirmed' WHERE id = ?").run(id);
  updateBookingStatus(id, "complete");
  const row = db.prepare("SELECT status FROM bookings WHERE id = ?").get(id) as { status: string };
  expect(row.status).toBe("complete");
});

test("updateBookingStatus throws on unknown status string", () => {
  const id = insertBooking();
  expect(() => updateBookingStatus(id, "unknown" as BookingStatus)).toThrow();
});

test("updateBookingStatus throws on backward transition confirmed → pending", () => {
  const id = insertBooking();
  db.prepare("UPDATE bookings SET status = 'confirmed' WHERE id = ?").run(id);
  expect(() => updateBookingStatus(id, "pending")).toThrow();
});

test("updateBookingStatus throws on backward transition complete → confirmed", () => {
  const id = insertBooking();
  db.prepare("UPDATE bookings SET status = 'complete' WHERE id = ?").run(id);
  expect(() => updateBookingStatus(id, "confirmed")).toThrow();
});
