import { Link } from "@remix-run/react";
import type { BookingDetail } from "~/types";

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default function BookingConfirmation({ booking }: { booking: BookingDetail }) {
  return (
    <main>
      <h1>Appointment Confirmed</h1>
      <article>
        <dl>
          <dt>Agent</dt>
          <dd>{booking.agent_name}</dd>
          <dt>Ailment</dt>
          <dd>{booking.ailment_name}</dd>
          <dt>Therapy</dt>
          <dd>{booking.therapy_name}</dd>
          <dt>Appointment Time</dt>
          <dd>{formatDateTime(booking.appointment_at)}</dd>
          <dt>Status</dt>
          <dd>{booking.status}</dd>
        </dl>
      </article>
      <Link to="/">Back to Home</Link>
    </main>
  );
}
