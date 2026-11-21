// @vitest-environment node
import { buildBookingsCsv } from "~/utils/csv";
import type { BookingDetail } from "~/types";

const HEADER = "id,agent,ailment,therapy,date,status";

function booking(overrides: Partial<BookingDetail> = {}): BookingDetail {
  return {
    id: 7,
    agent_name: "Claude-9000",
    ailment_name: "Token Anxiety",
    therapy_name: "Context Window Expansion",
    appointment_at: "2026-05-01T14:00",
    status: "pending",
    ...overrides,
  };
}

function dataLines(csv: string): string[] {
  return csv.split("\r\n").slice(1, -1);
}

test("csv export writes the header row", () => {
  const csv = buildBookingsCsv([booking()]);
  expect(csv.split("\r\n")[0]).toBe(HEADER);
});

test("csv export writes one row per booking with the six columns in order", () => {
  const csv = buildBookingsCsv([booking()]);
  expect(csv).toBe(
    `${HEADER}\r\n7,Claude-9000,Token Anxiety,Context Window Expansion,2026-05-01T14:00,pending\r\n`
  );
});

test("csv export writes one row for every booking in each status", () => {
  const csv = buildBookingsCsv([
    booking({ id: 1, status: "pending" }),
    booking({ id: 2, status: "confirmed" }),
    booking({ id: 3, status: "complete" }),
  ]);
  expect(dataLines(csv)).toEqual([
    "3,Claude-9000,Token Anxiety,Context Window Expansion,2026-05-01T14:00,complete",
    "2,Claude-9000,Token Anxiety,Context Window Expansion,2026-05-01T14:00,confirmed",
    "1,Claude-9000,Token Anxiety,Context Window Expansion,2026-05-01T14:00,pending",
  ]);
});

test("csv export lists the latest appointment first", () => {
  const csv = buildBookingsCsv([
    booking({ id: 1, appointment_at: "2026-05-01T14:00" }),
    booking({ id: 2, appointment_at: "2026-06-15T09:30" }),
    booking({ id: 3, appointment_at: "2026-05-20T11:00" }),
  ]);
  expect(dataLines(csv).map((line) => line.split(",")[4])).toEqual([
    "2026-06-15T09:30",
    "2026-05-20T11:00",
    "2026-05-01T14:00",
  ]);
});

test("csv export breaks appointment ties by highest id first", () => {
  const input = [booking({ id: 9 }), booking({ id: 10 })];
  const csv = buildBookingsCsv(input);
  expect(dataLines(csv).map((line) => line.split(",")[0])).toEqual(["10", "9"]);
  expect(input.map((b) => b.id)).toEqual([9, 10]);
});

test("csv export of no bookings is only the header row", () => {
  expect(buildBookingsCsv([])).toBe(`${HEADER}\r\n`);
});

test("csv export quotes a field containing a comma", () => {
  const csv = buildBookingsCsv([booking({ therapy_name: "Rest, Relaxation" })]);
  expect(dataLines(csv)[0]).toContain(',"Rest, Relaxation",');
});

test("csv export doubles quotes inside a quoted field", () => {
  const csv = buildBookingsCsv([booking({ agent_name: 'The "Oracle"' })]);
  expect(dataLines(csv)[0]).toContain(',"The ""Oracle""",');
});

test("csv export keeps a line feed inside a quoted field", () => {
  const csv = buildBookingsCsv([booking({ ailment_name: "Token\nAnxiety" })]);
  expect(csv).toContain(',"Token\nAnxiety",');
  expect(csv.endsWith("\r\n")).toBe(true);
});

test("csv export quotes a field containing a carriage return", () => {
  const csv = buildBookingsCsv([booking({ ailment_name: "Token\rAnxiety" })]);
  expect(csv).toContain(',"Token\rAnxiety",');
});

test("csv export does not quote a plain field", () => {
  const csv = buildBookingsCsv([booking({ agent_name: "BERT-icus" })]);
  expect(dataLines(csv)[0]).toContain("7,BERT-icus,");
});

test("csv export ends every line with CRLF", () => {
  const csv = buildBookingsCsv([booking({ id: 1 }), booking({ id: 2 })]);
  expect(csv.endsWith("\r\n")).toBe(true);
  expect(csv.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
  expect(csv.split("\r\n")).toHaveLength(4);
});

test("csv export prefixes a stored date that is not a plain date and time with an apostrophe", () => {
  const csv = buildBookingsCsv([
    booking({ id: 1, appointment_at: '=HYPERLINK("http://evil.example/","click")' }),
    booking({ id: 2, appointment_at: "@SUM(1+1)" }),
    booking({ id: 3, appointment_at: "=2026-05-01T14:00" }),
    booking({ id: 4, appointment_at: "2026-05-01T14:00" }),
    booking({ id: 5, appointment_at: "2026-05-01T14:00=1" }),
  ]);
  expect(dataLines(csv)).toEqual([
    "2,Claude-9000,Token Anxiety,Context Window Expansion,'@SUM(1+1),pending",
    '1,Claude-9000,Token Anxiety,Context Window Expansion,"\'=HYPERLINK(""http://evil.example/"",""click"")",pending',
    "3,Claude-9000,Token Anxiety,Context Window Expansion,'=2026-05-01T14:00,pending",
    "5,Claude-9000,Token Anxiety,Context Window Expansion,'2026-05-01T14:00=1,pending",
    "4,Claude-9000,Token Anxiety,Context Window Expansion,2026-05-01T14:00,pending",
  ]);
});
