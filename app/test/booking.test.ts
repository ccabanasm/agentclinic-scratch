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

function createBooking(data: {
  agentId: number;
  ailmentId: number;
  therapyId: number;
  appointmentAt: string;
}): number {
  const result = db
    .prepare(
      `INSERT INTO bookings (agent_id, ailment_id, therapy_id, appointment_at)
       VALUES (?, ?, ?, ?)`
    )
    .run(data.agentId, data.ailmentId, data.therapyId, data.appointmentAt);
  return result.lastInsertRowid as number;
}

function getBookingById(id: number) {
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
       WHERE bookings.id = ?`
    )
    .get(id) as Record<string, unknown> | undefined;
}

function getFirstIds() {
  const agent = db.prepare("SELECT id FROM agents LIMIT 1").get() as { id: number };
  const ailment = db.prepare("SELECT id FROM ailments LIMIT 1").get() as { id: number };
  const therapy = db.prepare("SELECT id FROM therapies LIMIT 1").get() as { id: number };
  return { agentId: agent.id, ailmentId: ailment.id, therapyId: therapy.id };
}

test("createBooking inserts a row and returns a valid integer id", () => {
  const { agentId, ailmentId, therapyId } = getFirstIds();
  const id = createBooking({ agentId, ailmentId, therapyId, appointmentAt: "2026-05-01T14:00" });
  expect(typeof id).toBe("number");
  expect(id).toBeGreaterThan(0);
});

test("createBooking sets status to 'pending' by default", () => {
  const { agentId, ailmentId, therapyId } = getFirstIds();
  const id = createBooking({ agentId, ailmentId, therapyId, appointmentAt: "2026-05-01T14:00" });
  const row = db.prepare("SELECT status FROM bookings WHERE id = ?").get(id) as { status: string };
  expect(row.status).toBe("pending");
});

test("getBookingById returns joined fields for an existing booking", () => {
  const { agentId, ailmentId, therapyId } = getFirstIds();
  const id = createBooking({ agentId, ailmentId, therapyId, appointmentAt: "2026-05-01T14:00" });
  const booking = getBookingById(id);
  expect(booking).toMatchObject({
    id: expect.any(Number),
    agent_name: expect.any(String),
    ailment_name: expect.any(String),
    therapy_name: expect.any(String),
    appointment_at: "2026-05-01T14:00",
    status: "pending",
  });
});

test("getBookingById returns undefined for a non-existent id", () => {
  expect(getBookingById(99999)).toBeUndefined();
});

test("bookings table rejects insert with missing agent_id", () => {
  const { ailmentId, therapyId } = getFirstIds();
  expect(() =>
    db
      .prepare("INSERT INTO bookings (ailment_id, therapy_id, appointment_at) VALUES (?, ?, ?)")
      .run(ailmentId, therapyId, "2026-05-01T14:00")
  ).toThrow();
});
