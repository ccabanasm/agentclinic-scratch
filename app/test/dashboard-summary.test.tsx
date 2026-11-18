import { render, screen, within } from "@testing-library/react";
import { useLoaderData } from "@remix-run/react";
import type { Mock } from "vitest";
import DashboardRoute from "~/routes/dashboard";
import type { BookingDetail } from "~/types";
import type { BookingSummary } from "~/utils/summary";

vi.mock("@remix-run/react", () => ({
  useLoaderData: vi.fn(),
  useRouteError: vi.fn(),
  isRouteErrorResponse: vi.fn(),
}));

vi.mock("~/components/StaffBookingList", () => ({
  default: ({ bookings }: { bookings: unknown[] }) => <p>{bookings.length} bookings listed</p>,
}));

const next: BookingDetail = {
  id: 2,
  agent_name: "Clippy-9",
  ailment_name: "Context Window Dread",
  therapy_name: "Prompt Detox",
  appointment_at: "2026-11-09T09:30",
  status: "confirmed",
};

const summary: BookingSummary = {
  total: 5,
  byStatus: { pending: 2, confirmed: 1, complete: 2 },
  topTherapy: { name: "Prompt Detox", count: 3 },
  nextAppointment: next,
};

function renderWith(data: BookingSummary, bookings: BookingDetail[] = [next]) {
  (useLoaderData as Mock).mockReturnValue({ bookings, summary: data });
  return render(<DashboardRoute />);
}

function valueOf(label: string): string | null {
  return screen.getByText(label, { selector: "dt" }).nextElementSibling?.textContent ?? null;
}

test("dashboard summary section is headed Clinic at a glance and comes before the booking list", () => {
  renderWith(summary);
  const heading = screen.getByRole("heading", { name: "Clinic at a glance" });
  const link = screen.getByRole("link", { name: "Download CSV" });
  const list = screen.getByText("1 bookings listed");
  expect(link.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(heading.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

test("dashboard Bookings heading is a level-2 heading between the summary section and the booking list", () => {
  const { container } = renderWith(summary);
  const heading = screen.getByRole("heading", { level: 2, name: "Bookings" });
  const glance = screen.getByRole("heading", { name: "Clinic at a glance" });
  const section = container.querySelector("section") as HTMLElement;
  const list = screen.getByText("1 bookings listed");
  expect(glance.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(section.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(section).not.toContainElement(heading);
  expect(heading.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(heading.nextElementSibling).toBe(list);
});

test("dashboard keeps the Bookings heading when there are no bookings", () => {
  const { container } = renderWith(
    { total: 0, byStatus: { pending: 0, confirmed: 0, complete: 0 }, topTherapy: null, nextAppointment: null },
    [],
  );
  const heading = screen.getByRole("heading", { level: 2, name: "Bookings" });
  const empty = screen.getByText("No bookings yet.");
  const section = container.querySelector("section") as HTMLElement;
  const list = screen.getByText("0 bookings listed");
  expect(empty.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(section.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(section).not.toContainElement(heading);
  expect(heading.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(heading.nextElementSibling).toBe(list);
});

test("dashboard has exactly one heading named Bookings and it is level 2", () => {
  renderWith(summary);
  expect(screen.getAllByRole("heading", { name: "Bookings" })).toHaveLength(1);
  expect(screen.getByRole("heading", { level: 2, name: "Bookings" })).toBeInTheDocument();
});

test("dashboard summary shows the total, the status counts, the top therapy and the next appointment", () => {
  renderWith(summary);
  expect(valueOf("Total")).toBe("5");
  expect(valueOf("Pending")).toBe("2");
  expect(valueOf("Confirmed")).toBe("1");
  expect(valueOf("Complete")).toBe("2");
  expect(valueOf("Top therapy")).toBe("Prompt Detox (3)");
  expect(valueOf("Next appointment")).toBe("Clippy-9 · Prompt Detox · 2026-11-09 09:30");
});

test("dashboard summary shows 0 for a status with no bookings", () => {
  renderWith({ ...summary, total: 3, byStatus: { pending: 2, confirmed: 1, complete: 0 } });
  expect(valueOf("Complete")).toBe("0");
});

test("dashboard summary says there are no bookings instead of showing zeros", () => {
  const { container } = renderWith(
    { total: 0, byStatus: { pending: 0, confirmed: 0, complete: 0 }, topTherapy: null, nextAppointment: null },
    [],
  );
  expect(screen.getByRole("heading", { name: "Clinic at a glance" })).toBeInTheDocument();
  expect(screen.getByText("No bookings yet.")).toBeInTheDocument();
  for (const label of ["Total", "Pending", "Confirmed", "Complete", "Top therapy", "Next appointment"]) {
    expect(screen.queryByText(label)).not.toBeInTheDocument();
  }
  expect(container.querySelector("dl")).toBeNull();
  expect(screen.queryByText("0")).not.toBeInTheDocument();
});

test("dashboard summary says there is no upcoming appointment when none is due", () => {
  renderWith({ ...summary, nextAppointment: null });
  expect(valueOf("Next appointment")).toBe("No upcoming appointment");
  expect(valueOf("Total")).toBe("5");
  expect(valueOf("Pending")).toBe("2");
  expect(valueOf("Top therapy")).toBe("Prompt Detox (3)");
});

test("dashboard summary escapes markup in an agent name", () => {
  const { container } = renderWith({
    ...summary,
    nextAppointment: { ...next, agent_name: "<b>Eve</b>" },
  });
  const section = container.querySelector("section") as HTMLElement;
  expect(within(section).getByText(/<b>Eve<\/b>/)).toBeInTheDocument();
  expect(container.querySelector("b")).toBeNull();
});
