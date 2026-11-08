import { render, screen } from "@testing-library/react";
import { useLoaderData } from "@remix-run/react";
import type { Mock } from "vitest";
import DashboardRoute from "~/routes/dashboard";

vi.mock("@remix-run/react", () => ({
  useLoaderData: vi.fn(),
  useRouteError: vi.fn(),
  isRouteErrorResponse: vi.fn(),
}));

vi.mock("~/components/StaffBookingList", () => ({
  default: ({ bookings }: { bookings: unknown[] }) => <p>{bookings.length} bookings listed</p>,
}));

const booking = {
  id: 1,
  agent_name: "Clippy-9",
  ailment_name: "Context Window Dread",
  therapy_name: "Prompt Detox",
  appointment_at: "2026-11-06T09:30",
  status: "pending",
};

const summary = {
  total: 1,
  byStatus: { pending: 1, confirmed: 0, complete: 0 },
  topTherapy: { name: "Prompt Detox", count: 1 },
  nextAppointment: booking,
};

const emptySummary = {
  total: 0,
  byStatus: { pending: 0, confirmed: 0, complete: 0 },
  topTherapy: null,
  nextAppointment: null,
};

test("dashboard shows a Download CSV link to the export", () => {
  (useLoaderData as Mock).mockReturnValue({ bookings: [booking], summary });
  render(<DashboardRoute />);
  const link = screen.getByRole("link", { name: "Download CSV" });
  expect(link).toHaveAttribute("href", "/dashboard/export.csv");
  expect(screen.getByText("1 bookings listed")).toBeInTheDocument();
});

test("dashboard shows the Download CSV link with no bookings", () => {
  (useLoaderData as Mock).mockReturnValue({ bookings: [], summary: emptySummary });
  render(<DashboardRoute />);
  const link = screen.getByRole("link", { name: "Download CSV" });
  expect(link).toHaveAttribute("href", "/dashboard/export.csv");
  expect(screen.getByText("0 bookings listed")).toBeInTheDocument();
});
