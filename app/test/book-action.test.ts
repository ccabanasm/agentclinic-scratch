// @vitest-environment node
import { createBooking } from "~/db.server";

vi.mock("~/db.server", () => ({
  getAgents: vi.fn(() => []),
  getAilments: vi.fn(() => []),
  getTherapies: vi.fn(() => []),
  createBooking: vi.fn(() => 42),
}));

import { action } from "~/routes/book";

const DATE_ERROR = "Please choose a date and time.";

function callAction(appointmentAt: string) {
  const body = new URLSearchParams({
    agentId: "1",
    ailmentId: "2",
    therapyId: "3",
    appointmentAt,
  });
  const request = new Request("http://localhost/book", { method: "POST", body });
  return action({ request, params: {}, context: {} });
}

beforeEach(() => {
  vi.mocked(createBooking).mockClear();
});

describe("book action", () => {
  it("rejects a formula as the appointment time", async () => {
    const formula = '=HYPERLINK("http://evil.example/","click")';
    const result = await callAction(formula);
    expect(result).toEqual({
      errors: { appointmentAt: DATE_ERROR },
      values: { agentId: "1", ailmentId: "2", therapyId: "3", appointmentAt: formula },
    });
    expect(createBooking).not.toHaveBeenCalled();
  });

  it("rejects a formula that contains a valid date and time", async () => {
    const result = await callAction("=2026-05-01T14:00");
    expect(result).toMatchObject({ errors: { appointmentAt: DATE_ERROR } });
    expect(createBooking).not.toHaveBeenCalled();
  });

  it("rejects an appointment time with text after the date and time", async () => {
    const trailing = "2026-05-01T14:00,=cmd()";
    const result = await callAction(trailing);
    expect(result).toEqual({
      errors: { appointmentAt: DATE_ERROR },
      values: { agentId: "1", ailmentId: "2", therapyId: "3", appointmentAt: trailing },
    });
    expect(createBooking).not.toHaveBeenCalled();
  });

  it("rejects an appointment time without the time part", async () => {
    const result = await callAction("2026-05-01");
    expect(result).toMatchObject({ errors: { appointmentAt: DATE_ERROR } });
    expect(createBooking).not.toHaveBeenCalled();
  });

  it("accepts a YYYY-MM-DDTHH:MM appointment time", async () => {
    const response = (await callAction("2026-05-01T14:00")) as Response;
    expect(createBooking).toHaveBeenCalledWith({
      agentId: 1,
      ailmentId: 2,
      therapyId: 3,
      appointmentAt: "2026-05-01T14:00",
    });
    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe("/book/confirmation?id=42");
  });
});
