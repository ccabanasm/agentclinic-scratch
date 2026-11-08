// @vitest-environment node
import { summarizeBookings } from "~/utils/summary";
import type { BookingDetail, BookingStatus } from "~/types";

const NOW = "2026-11-08T10:00";

function booking(overrides: Partial<BookingDetail> = {}): BookingDetail {
  return {
    id: 1,
    agent_name: "Clippy-9",
    ailment_name: "Context Window Dread",
    therapy_name: "Prompt Detox",
    appointment_at: "2026-11-09T09:00",
    status: "pending",
    ...overrides,
  };
}

test("summarizeBookings counts the total", () => {
  const bookings = [
    booking({ id: 1, status: "pending" }),
    booking({ id: 2, status: "confirmed" }),
    booking({ id: 3, status: "complete" }),
  ];
  expect(summarizeBookings(bookings, NOW).total).toBe(3);
});

test("summarizeBookings counts each status and keeps 0 for a status no booking has", () => {
  const bookings = [booking({ id: 1, status: "pending" }), booking({ id: 2, status: "pending" })];
  expect(summarizeBookings(bookings, NOW).byStatus).toEqual({ pending: 2, confirmed: 0, complete: 0 });
});

test("summarizeBookings of no bookings has total 0, zero counts, no top therapy and no next appointment", () => {
  expect(summarizeBookings([], NOW)).toEqual({
    total: 0,
    byStatus: { pending: 0, confirmed: 0, complete: 0 },
    topTherapy: null,
    nextAppointment: null,
  });
});

test("summarizeBookings names the most booked therapy with its count", () => {
  const bookings = [
    booking({ id: 1, therapy_name: "Context Window Expansion" }),
    booking({ id: 2, therapy_name: "Prompt Detox" }),
    booking({ id: 3, therapy_name: "Context Window Expansion" }),
    booking({ id: 4, therapy_name: "Prompt Detox" }),
    booking({ id: 5, therapy_name: "Prompt Detox" }),
    booking({ id: 6, therapy_name: "Zen" }),
  ];
  expect(summarizeBookings(bookings, NOW).topTherapy).toEqual({ name: "Prompt Detox", count: 3 });
  // The first and the last therapy seen are not the most booked one.
  expect(summarizeBookings(bookings, NOW).topTherapy?.name).not.toBe("Context Window Expansion");
  expect(summarizeBookings(bookings, NOW).topTherapy?.name).not.toBe("Zen");
});

test("summarizeBookings breaks a therapy tie by the name that sorts first", () => {
  const apple = (id: number) => booking({ id, therapy_name: "apple" });
  const zen = (id: number) => booking({ id, therapy_name: "Zen" });
  const appleFirst = [apple(1), apple(2), zen(3), zen(4)];
  const zenFirst = [zen(3), zen(4), apple(1), apple(2)];
  expect(summarizeBookings(appleFirst, NOW).topTherapy).toEqual({ name: "Zen", count: 2 });
  expect(summarizeBookings(zenFirst, NOW).topTherapy).toEqual({ name: "Zen", count: 2 });
});

test("summarizeBookings counts a booking with another appointment time shape in the total, the status counts and the top therapy", () => {
  const bookings = [
    booking({ id: 1, therapy_name: "Prompt Detox", appointment_at: "", status: "pending" }),
    booking({ id: 2, therapy_name: "Prompt Detox", appointment_at: "aaa", status: "confirmed" }),
    booking({ id: 3, therapy_name: "Zen", appointment_at: "2026-12-01T09:00", status: "pending" }),
  ];
  const summary = summarizeBookings(bookings, NOW);
  expect(summary.total).toBe(3);
  expect(summary.byStatus).toEqual({ pending: 2, confirmed: 1, complete: 0 });
  expect(summary.topTherapy).toEqual({ name: "Prompt Detox", count: 2 });
});

test("summarizeBookings counts a booking with an unknown status in the total but in no status count", () => {
  const bookings = [
    booking({ id: 1, status: "pending" }),
    booking({ id: 2, status: "archived" as BookingStatus }),
  ];
  const summary = summarizeBookings(bookings, NOW);
  expect(summary.total).toBe(2);
  expect(summary.byStatus).toEqual({ pending: 1, confirmed: 0, complete: 0 });
  expect(Object.keys(summary.byStatus)).toHaveLength(3);
});

test("summarizeBookings picks the earliest open appointment from now on", () => {
  const bookings = [
    booking({ id: 1, appointment_at: "2026-11-09T09:00" }),
    booking({ id: 2, appointment_at: "2026-11-08T15:30", status: "confirmed" }),
    booking({ id: 3, appointment_at: "2026-11-07T09:00" }),
  ];
  expect(summarizeBookings(bookings, NOW).nextAppointment?.id).toBe(2);
  expect(summarizeBookings([...bookings].reverse(), NOW).nextAppointment?.id).toBe(2);
});

test("summarizeBookings includes an appointment at exactly now", () => {
  const bookings = [booking({ id: 1, appointment_at: "2026-11-08T10:00" })];
  expect(summarizeBookings(bookings, NOW).nextAppointment?.id).toBe(1);
});

test("summarizeBookings leaves out an appointment one minute before now", () => {
  const bookings = [booking({ id: 1, appointment_at: "2026-11-08T09:59" })];
  expect(summarizeBookings(bookings, NOW).nextAppointment).toBeNull();
});

test("summarizeBookings never picks a complete booking as the next appointment", () => {
  const bookings = [
    booking({ id: 1, appointment_at: "2026-11-08T11:00", status: "complete" }),
    booking({ id: 2, appointment_at: "2026-11-09T09:00", status: "pending" }),
  ];
  expect(summarizeBookings(bookings, NOW).nextAppointment?.id).toBe(2);
});

test("summarizeBookings picks the lower id when appointments share a time", () => {
  const at = "2026-11-09T09:00";
  const nine = booking({ id: 9, appointment_at: at });
  const ten = booking({ id: 10, appointment_at: at });
  expect(summarizeBookings([ten, nine], NOW).nextAppointment?.id).toBe(9);
  expect(summarizeBookings([nine, ten], NOW).nextAppointment?.id).toBe(9);
});

test("summarizeBookings never picks an appointment time that is not YYYY-MM-DDTHH:MM", () => {
  const earlyNow = "2026-01-01T00:00";
  const unusual = ["", "aaa", "2026-12-01", "=2026-12-01T09:00", "2026-12-01T09:00:00"];
  for (const appointment_at of unusual) {
    const only = [booking({ id: 1, appointment_at })];
    expect(summarizeBookings(only, earlyNow).nextAppointment).toBeNull();
  }
  const valid = booking({ id: 99, appointment_at: "2026-12-02T09:00" });
  const all = [...unusual.map((appointment_at, i) => booking({ id: i + 1, appointment_at })), valid];
  expect(summarizeBookings(all, earlyNow).nextAppointment).toBe(valid);
});

test("summarizeBookings returns the booking itself as the next appointment", () => {
  const next = booking({ id: 5, appointment_at: "2026-11-09T09:00" });
  expect(summarizeBookings([booking({ id: 6, appointment_at: "2026-11-20T09:00" }), next], NOW).nextAppointment).toBe(next);
});

test("summarizeBookings has no next appointment when none is due", () => {
  const allComplete = [booking({ id: 1, status: "complete" }), booking({ id: 2, status: "complete" })];
  expect(summarizeBookings(allComplete, NOW).nextAppointment).toBeNull();
  const allPast = [booking({ id: 1, appointment_at: "2026-11-01T09:00" }), booking({ id: 2, appointment_at: "2026-11-08T09:59" })];
  expect(summarizeBookings(allPast, NOW).nextAppointment).toBeNull();
});

test("summarizeBookings leaves the bookings and their order unchanged", () => {
  const bookings = [
    booking({ id: 3, appointment_at: "2026-11-12T09:00", therapy_name: "Zen" }),
    booking({ id: 1, appointment_at: "2026-11-09T09:00" }),
    booking({ id: 2, appointment_at: "2026-11-10T09:00", status: "complete" }),
  ];
  const before = structuredClone(bookings);
  bookings.forEach((b) => Object.freeze(b));
  Object.freeze(bookings);
  expect(() => summarizeBookings(bookings, NOW)).not.toThrow();
  expect(bookings).toEqual(before);
  expect(bookings.map((b) => b.id)).toEqual([3, 1, 2]);
});
