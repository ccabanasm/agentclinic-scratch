// @vitest-environment node
import Database from "better-sqlite3";
import { readFileSync } from "fs";
import { join } from "path";
import type { BookingDetail } from "~/types";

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

function getSecondAgentId(): number {
  const agents = db.prepare("SELECT id FROM agents ORDER BY id ASC LIMIT 2").all() as { id: number }[];
  return agents[1].id;
}

function insertBooking(agentId: number, appointmentAt: string): number {
  const { ailmentId, therapyId } = getFirstIds();
  const result = db
    .prepare("INSERT INTO bookings (agent_id, ailment_id, therapy_id, appointment_at) VALUES (?, ?, ?, ?)")
    .run(agentId, ailmentId, therapyId, appointmentAt);
  return result.lastInsertRowid as number;
}

function getBookingsByAgentId(agentId: number): BookingDetail[] {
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
       WHERE bookings.agent_id = ?
       ORDER BY bookings.appointment_at ASC`
    )
    .all(agentId) as BookingDetail[];
}

test("getBookingsByAgentId returns only bookings for the specified agent", () => {
  const { agentId } = getFirstIds();
  const otherId = getSecondAgentId();

  insertBooking(agentId, "2026-05-01T10:00");
  insertBooking(agentId, "2026-05-02T11:00");
  insertBooking(otherId, "2026-05-03T12:00");

  const results = getBookingsByAgentId(agentId);
  expect(results).toHaveLength(2);
  results.forEach((r) => expect(r.agent_name).toEqual(expect.any(String)));
});

test("getBookingsByAgentId returns joined ailment_name and therapy_name", () => {
  const { agentId } = getFirstIds();
  insertBooking(agentId, "2026-05-01T10:00");
  const [booking] = getBookingsByAgentId(agentId);
  expect(booking.ailment_name).toBeTruthy();
  expect(booking.therapy_name).toBeTruthy();
});

test("getBookingsByAgentId returns empty array for agent with no bookings", () => {
  const { agentId } = getFirstIds();
  expect(getBookingsByAgentId(agentId)).toHaveLength(0);
});

test("upcoming/past split is correct based on appointment_at vs now", () => {
  const { agentId } = getFirstIds();
  const now = new Date().toISOString().slice(0, 16);

  const pastTime = "2020-01-01T10:00";
  const futureTime = "2099-12-31T23:59";

  insertBooking(agentId, pastTime);
  insertBooking(agentId, futureTime);

  const bookings = getBookingsByAgentId(agentId);
  const upcoming = bookings.filter((b) => b.appointment_at >= now);
  const past = bookings.filter((b) => b.appointment_at < now);

  expect(upcoming).toHaveLength(1);
  expect(upcoming[0].appointment_at).toBe(futureTime);
  expect(past).toHaveLength(1);
  expect(past[0].appointment_at).toBe(pastTime);
});
