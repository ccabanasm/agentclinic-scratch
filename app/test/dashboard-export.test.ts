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

import { createStaffSession } from "~/utils/auth.server";
import { loader } from "~/routes/dashboard.export[.]csv";

const originalTz = process.env.TZ;
const originalToken = process.env.EXPORT_TOKEN;
const TOKEN = "export-token-for-tests";

function callLoader(headers: Record<string, string> = { Authorization: `Bearer ${TOKEN}` }) {
  return (loader as (args: LoaderFunctionArgs) => Promise<Response>)({
    request: new Request("http://localhost/dashboard/export.csv", { headers }),
    params: {},
    context: {},
  });
}

// A real staff cookie, from the same session storage the login action uses.
async function staffCookie() {
  const response = await createStaffSession("/dashboard");
  return response.headers.get("Set-Cookie")!.split(";")[0];
}

beforeEach(() => {
  process.env.EXPORT_TOKEN = TOKEN;
});

afterEach(() => {
  if (originalToken === undefined) {
    delete process.env.EXPORT_TOKEN;
  } else {
    process.env.EXPORT_TOKEN = originalToken;
  }
  vi.useRealTimers();
  if (originalTz === undefined) {
    delete process.env.TZ;
  } else {
    process.env.TZ = originalTz;
  }
});

describe("export route", () => {
  it("refuses a request with no credential", async () => {
    const response = await callLoader({});
    expect(response.status).toBe(401);
    expect(response.headers.get("WWW-Authenticate")).toBe("Bearer");
    expect(response.headers.get("Content-Type")).not.toContain("text/csv");
    expect(await response.text()).not.toContain("Claude-9000");
  });

  it("refuses a wrong token", async () => {
    const response = await callLoader({ Authorization: "Bearer not-the-token" });
    expect(response.status).toBe(401);
    expect(await response.text()).not.toContain("Claude-9000");
  });

  it("refuses a token of the wrong scheme", async () => {
    const response = await callLoader({ Authorization: TOKEN });
    expect(response.status).toBe(401);
  });

  it("refuses every request when EXPORT_TOKEN is not set", async () => {
    delete process.env.EXPORT_TOKEN;
    expect((await callLoader({ Authorization: "Bearer " })).status).toBe(401);
    expect((await callLoader({ Authorization: "Bearer undefined" })).status).toBe(401);
    expect((await callLoader({})).status).toBe(401);
  });

  it("refuses a token sent in the query string", async () => {
    const response = await (loader as (args: LoaderFunctionArgs) => Promise<Response>)({
      request: new Request(`http://localhost/dashboard/export.csv?token=${TOKEN}`),
      params: {},
      context: {},
    });
    expect(response.status).toBe(401);
  });

  it("serves the CSV to a correct token", async () => {
    const response = await callLoader({ Authorization: `Bearer ${TOKEN}` });
    expect(response.status).toBe(200);
    expect(await response.text()).toBe(buildBookingsCsv(rows));
  });

  it("serves the CSV to a signed-in staff session", async () => {
    delete process.env.EXPORT_TOKEN;
    const response = await callLoader({ Cookie: await staffCookie() });
    expect(response.status).toBe(200);
    expect(await response.text()).toBe(buildBookingsCsv(rows));
  });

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
