import type { MetaFunction, ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { redirect } from "@remix-run/node";
import { useLoaderData, useRouteError, isRouteErrorResponse } from "@remix-run/react";
import { requireStaffAuth } from "~/utils/auth.server";
import { getAllBookings, updateBookingStatus } from "~/db.server";
import type { BookingStatus } from "~/types";
import StaffBookingList from "~/components/StaffBookingList";

export const meta: MetaFunction = () => [{ title: "Staff Dashboard — AgentClinic" }];

export async function loader({ request }: LoaderFunctionArgs) {
  await requireStaffAuth(request);
  return { bookings: getAllBookings() };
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
  const { bookings } = useLoaderData<typeof loader>();
  return (
    <main>
      <h1>Staff Dashboard</h1>
      <p><a href="/dashboard/export.csv">Download CSV</a></p>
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
