// @vitest-environment node
import type { LoaderFunctionArgs } from "@remix-run/node";
import type { BookingDetail } from "~/types";

const { getAllBookings, requireStaffAuth } = vi.hoisted(() => ({
  getAllBookings: vi.fn(),
  requireStaffAuth: vi.fn(),
}));

vi.mock("~/db.server", () => ({ getAllBookings, updateBookingStatus: vi.fn() }));
vi.mock("~/utils/auth.server", () => ({ requireStaffAuth }));

import { loader } from "~/routes/dashboard";

const originalTz = process.env.TZ;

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

async function callLoader() {
  const args = { request: new Request("http://localhost/dashboard"), params: {}, context: {} };
  return (await loader(args as unknown as LoaderFunctionArgs)) as {
    bookings: BookingDetail[];
    summary: { total: number; nextAppointment: BookingDetail | null };
  };
}

function setClock(tz: string, iso: string) {
  process.env.TZ = tz;
  vi.setSystemTime(new Date(iso));
}

beforeEach(() => {
  vi.useFakeTimers();
  getAllBookings.mockReset();
  requireStaffAuth.mockReset();
  requireStaffAuth.mockResolvedValue(undefined);
});

afterEach(() => {
  vi.useRealTimers();
  if (originalTz === undefined) {
    delete process.env.TZ;
  } else {
    process.env.TZ = originalTz;
  }
});

test("dashboard loader returns the bookings and a summary of them", async () => {
  setClock("UTC", "2026-11-08T10:00:00Z");
  const bookings = [booking({ id: 1 }), booking({ id: 2, status: "complete" })];
  getAllBookings.mockReturnValue(bookings);
  const data = await callLoader();
  expect(data.bookings).toBe(bookings);
  expect(data.summary.total).toBe(2);
  expect(data.summary.nextAppointment).toBe(bookings[0]);
  expect(getAllBookings).toHaveBeenCalledTimes(1);
});

test("dashboard loader leaves the bookings in the order it read them", async () => {
  setClock("UTC", "2026-11-08T10:00:00Z");
  const bookings = [
    booking({ id: 3, appointment_at: "2026-11-12T09:00" }),
    booking({ id: 1, appointment_at: "2026-11-09T09:00" }),
    booking({ id: 2, appointment_at: "2026-11-10T09:00" }),
  ];
  getAllBookings.mockReturnValue(bookings);
  const data = await callLoader();
  expect(data.bookings.map((b) => b.id)).toEqual([3, 1, 2]);
});

test("dashboard loader asks for the staff session before it reads the bookings", async () => {
  requireStaffAuth.mockRejectedValue(new Response(null, { status: 302 }));
  await expect(callLoader()).rejects.toBeInstanceOf(Response);
  expect(requireStaffAuth).toHaveBeenCalledTimes(1);
  expect(getAllBookings).not.toHaveBeenCalled();
});

test("dashboard loader builds the current time from local time east of UTC", async () => {
  setClock("Asia/Tokyo", "2026-11-06T23:30:00Z"); // 2026-11-07T08:30 in Tokyo
  const nine = booking({ id: 2, appointment_at: "2026-11-07T09:00" });
  getAllBookings.mockReturnValue([booking({ id: 1, appointment_at: "2026-11-07T08:00" }), nine]);
  expect((await callLoader()).summary.nextAppointment).toBe(nine);
});

test("dashboard loader builds the current time from local time west of UTC", async () => {
  setClock("America/Sao_Paulo", "2026-11-06T00:30:00Z"); // 2026-11-05T21:30 in São Paulo
  const ten = booking({ id: 2, appointment_at: "2026-11-05T22:00" });
  getAllBookings.mockReturnValue([booking({ id: 1, appointment_at: "2026-11-05T21:00" }), ten]);
  expect((await callLoader()).summary.nextAppointment).toBe(ten);
});

test("dashboard loader writes the current time with zero padding", async () => {
  setClock("UTC", "2026-01-02T03:04:00Z");
  const due = booking({ id: 2, appointment_at: "2026-01-02T03:04" });
  getAllBookings.mockReturnValue([booking({ id: 1, appointment_at: "2026-01-02T03:03" }), due]);
  expect((await callLoader()).summary.nextAppointment).toBe(due);
});
