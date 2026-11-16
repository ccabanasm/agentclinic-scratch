import type { MetaFunction, ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { redirect } from "@remix-run/node";
import { useLoaderData, useRouteError, isRouteErrorResponse } from "@remix-run/react";
import { requireStaffAuth } from "~/utils/auth.server";
import { getAllBookings, updateBookingStatus } from "~/db.server";
import type { BookingDetail, BookingStatus } from "~/types";
import { summarizeBookings } from "~/utils/summary";
import StaffBookingList from "~/components/StaffBookingList";

export const meta: MetaFunction = () => [{ title: "Staff Dashboard — AgentClinic" }];

// The server's local time as `YYYY-MM-DDTHH:MM`, the form of `appointment_at`. Not `toISOString()`:
// that is UTC, which is hours off the appointments' plain local times.
function localNow(): string {
  const date = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  const year = String(date.getFullYear()).padStart(4, "0");
  return `${year}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export async function loader({ request }: LoaderFunctionArgs) {
  await requireStaffAuth(request);
  const bookings = getAllBookings();
  return { bookings, summary: summarizeBookings(bookings, localNow()) };
}

function formatNextAppointment(booking: BookingDetail): string {
  const [date, time] = booking.appointment_at.split("T");
  return `${booking.agent_name} · ${booking.therapy_name} · ${date} ${time}`;
}

export async function action({ request }: ActionFunctionArgs) {
  await requireStaffAuth(request);
  const form = await request.formData();
  const bookingId = Number(form.get("bookingId"));
  const newStatus = form.get("newStatus") as BookingStatus;
  updateBookingStatus(bookingId, newStatus);
  return redirect("/dashboard");
}

export default function DashboardRoute() {
  const { bookings, summary } = useLoaderData<typeof loader>();
  return (
    <main>
      <h1>Staff Dashboard</h1>
      <p><a href="/dashboard/export.csv">Download CSV</a></p>
      <section>
        <h2>Clinic at a glance</h2>
        {summary.total === 0 ? (
          <p>No bookings yet.</p>
        ) : (
          <dl>
            <dt>Total</dt>
            <dd>{summary.total}</dd>
            <dt>Pending</dt>
            <dd>{summary.byStatus.pending}</dd>
            <dt>Confirmed</dt>
            <dd>{summary.byStatus.confirmed}</dd>
            <dt>Complete</dt>
            <dd>{summary.byStatus.complete}</dd>
            <dt>Top therapy</dt>
            <dd>{summary.topTherapy ? `${summary.topTherapy.name} (${summary.topTherapy.count})` : "None"}</dd>
            <dt>Next appointment</dt>
            <dd>
              {summary.nextAppointment
                ? formatNextAppointment(summary.nextAppointment)
                : "No upcoming appointment"}
            </dd>
          </dl>
        )}
      </section>
      <h2>Bookings</h2>
      <StaffBookingList bookings={bookings} />
    </main>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error) && error.status === 404
    ? "Page not found."
    : "Something went wrong. Please try again.";
  return <main><h1>{message}</h1><a href="/">Go home</a></main>;
}
