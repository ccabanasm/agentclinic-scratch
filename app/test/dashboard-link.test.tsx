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
  agentName: "Clippy-9",
  ailmentName: "Context Window Dread",
  therapyName: "Prompt Detox",
  appointmentAt: "2026-11-06T09:30",
  status: "pending",
};

test("dashboard shows a Download CSV link to the export", () => {
  (useLoaderData as Mock).mockReturnValue({ bookings: [booking] });
  render(<DashboardRoute />);
  const link = screen.getByRole("link", { name: "Download CSV" });
  expect(link).toHaveAttribute("href", "/dashboard/export.csv");
  expect(screen.getByText("1 bookings listed")).toBeInTheDocument();
});

test("dashboard shows the Download CSV link with no bookings", () => {
  (useLoaderData as Mock).mockReturnValue({ bookings: [] });
  render(<DashboardRoute />);
  const link = screen.getByRole("link", { name: "Download CSV" });
  expect(link).toHaveAttribute("href", "/dashboard/export.csv");
  expect(screen.getByText("0 bookings listed")).toBeInTheDocument();
});
