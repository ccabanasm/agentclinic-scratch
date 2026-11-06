// @vitest-environment node
import type { LoaderFunctionArgs } from "@remix-run/node";
import type { BookingDetail } from "~/types";
import { buildBookingsCsv } from "~/utils/csv";

const rows: BookingDetail[] = [
  {
    id: 1,
    agent_name: "Claude-9000",
    ailment_name: "Token Anxiety",
    therapy_name: "Context Window Expansion",
    appointment_at: "2026-05-01T14:00",
    status: "pending",
  },
  {
    id: 2,
    agent_name: 'The "Oracle"',
    ailment_name: "Prompt Fatigue",
    therapy_name: "Rest, Relaxation",
    appointment_at: "2026-06-15T09:30",
    status: "confirmed",
  },
];

vi.mock("~/db.server", () => ({
  getAllBookings: vi.fn(() => rows),
}));

vi.mock("~/utils/auth.server", () => ({
  requireStaffAuth: vi.fn(async () => undefined),
}));

import { loader } from "~/routes/dashboard.export[.]csv";

const originalTz = process.env.TZ;

// The loader declares no parameters today; pass real loader args so the tests keep working when it
// starts reading the request.
function callLoader() {
  return (loader as (args: LoaderFunctionArgs) => Promise<Response>)({
    request: new Request("http://localhost/dashboard/export.csv"),
    params: {},
    context: {},
  });
}

afterEach(() => {
  vi.useRealTimers();
  if (originalTz === undefined) {
    delete process.env.TZ;
  } else {
    process.env.TZ = originalTz;
  }
});

describe("export route", () => {
  it("sets the text/csv content type", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-06T12:00:00Z"));
    const response = await callLoader();
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("text/csv; charset=utf-8");
  });

  it("names the attachment after the UTC date", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-06T12:00:00Z"));
    const response = await callLoader();
    expect(response.headers.get("Content-Disposition")).toBe(
      'attachment; filename="bookings-2026-11-06.csv"'
    );
  });

  it("uses the UTC date east of UTC", async () => {
    process.env.TZ = "Asia/Tokyo";
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-06T23:30:00Z"));
    const response = await callLoader();
    expect(response.headers.get("Content-Disposition")).toBe(
      'attachment; filename="bookings-2026-11-06.csv"'
    );
  });

  it("uses the UTC date west of UTC", async () => {
    process.env.TZ = "America/Sao_Paulo";
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-06T00:30:00Z"));
    const response = await callLoader();
    expect(response.headers.get("Content-Disposition")).toBe(
      'attachment; filename="bookings-2026-11-06.csv"'
    );
  });

  it("body is the CSV of getAllBookings", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-06T12:00:00Z"));
    const response = await callLoader();
    const body = await response.text();
    expect(body).toBe(buildBookingsCsv(rows));
    expect(body).toBe(
      "id,agent,ailment,therapy,date,status\r\n" +
        '2,"The ""Oracle""",Prompt Fatigue,"Rest, Relaxation",2026-06-15T09:30,confirmed\r\n' +
        "1,Claude-9000,Token Anxiety,Context Window Expansion,2026-05-01T14:00,pending\r\n"
    );
  });
});
