import { render, screen } from "@testing-library/react";
import { useLoaderData } from "@remix-run/react";
import type { Mock } from "vitest";
import DashboardRoute from "~/routes/dashboard";
import type { BookingDetail } from "~/types";
import type { BookingSummary } from "~/utils/summary";

vi.mock("@remix-run/react", () => ({
  useLoaderData: vi.fn(),
  useRouteError: vi.fn(),
  isRouteErrorResponse: vi.fn(),
  useNavigation: () => ({ state: "idle" }),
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
  total: 1,
  byStatus: { pending: 0, confirmed: 1, complete: 0 },
  topTherapy: { name: "Prompt Detox", count: 1 },
  nextAppointment: next,
};

const emptySummary: BookingSummary = {
  total: 0,
  byStatus: { pending: 0, confirmed: 0, complete: 0 },
  topTherapy: null,
  nextAppointment: null,
};

function renderWith(data: BookingSummary, bookings: BookingDetail[]) {
  (useLoaderData as Mock).mockReturnValue({ bookings, summary: data });
  return render(<DashboardRoute />);
}

test("dashboard with the real booking list has exactly one heading named Bookings, at level 2", () => {
  renderWith(summary, [next]);
  expect(screen.getByRole("table")).toBeInTheDocument();
  expect(screen.getAllByRole("heading", { name: "Bookings" })).toHaveLength(1);
  expect(screen.getByRole("heading", { level: 2, name: "Bookings" })).toBeInTheDocument();
});

test("dashboard with the real empty booking list has exactly one heading named Bookings, at level 2", () => {
  renderWith(emptySummary, []);
  expect(screen.getByText(/Check back after agents start booking appointments/)).toBeInTheDocument();
  expect(screen.getAllByRole("heading", { name: "Bookings" })).toHaveLength(1);
  expect(screen.getByRole("heading", { level: 2, name: "Bookings" })).toBeInTheDocument();
});
