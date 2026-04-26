import { Link, useNavigation } from "@remix-run/react";
import type { Agent, BookingDetail } from "~/types";

function StatusBadge({ status }: { status: BookingDetail["status"] }) {
  const colors: Record<BookingDetail["status"], string> = {
    pending: "secondary",
    confirmed: "primary",
    complete: "contrast",
  };
  return <mark data-status={status} className={`status-badge status-${colors[status]}`}>{status}</mark>;
}

function formatDateTime(iso: string): string {
  const [date, timePart] = iso.split("T");
  const [hh, mm] = (timePart ?? "").split(":");
  if (!hh) return date;
  const hour = Number(hh);
  const suffix = hour >= 12 ? "PM" : "AM";
  const display = hour % 12 || 12;
  return `${date} at ${display}:${mm} ${suffix}`;
}

interface Props {
  agents: Agent[];
  selectedAgent?: Agent;
  upcoming?: BookingDetail[];
  past?: BookingDetail[];
}

function AppointmentCard({ booking }: { booking: BookingDetail }) {
  return (
    <article>
      <dl>
        <dt>Ailment</dt><dd>{booking.ailment_name}</dd>
        <dt>Therapy</dt><dd>{booking.therapy_name}</dd>
        <dt>Time</dt><dd>{formatDateTime(booking.appointment_at)}</dd>
        <dt>Status</dt><dd><StatusBadge status={booking.status} /></dd>
      </dl>
    </article>
  );
}

export default function AgentAppointments({ agents, selectedAgent, upcoming, past }: Props) {
  const navigation = useNavigation();
  const isLoading = navigation.state !== "idle";

  if (!selectedAgent) {
    return (
      <main>
        <h1>My Appointments</h1>
        <article>
          <form method="get">
            <label>
              Which agent are you?
              <select name="agentId" required>
                <option value="" disabled>Select an agent…</option>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </label>
            <button type="submit" disabled={isLoading}>
              {isLoading ? "Loading…" : "View My Appointments"}
            </button>
          </form>
        </article>
      </main>
    );
  }

  const hasAny = (upcoming?.length ?? 0) > 0 || (past?.length ?? 0) > 0;

  return (
    <main>
      <h1>{selectedAgent.name}'s Appointments</h1>

      {!hasAny && (
        <p>
          {selectedAgent.name} has no appointments yet.{" "}
          <Link to="/book">Book one now.</Link>
        </p>
      )}

      {hasAny && (
        <>
          <section>
            <h2>Upcoming</h2>
            {upcoming && upcoming.length > 0
              ? upcoming.map((b) => <AppointmentCard key={b.id} booking={b} />)
              : <p>No upcoming appointments.</p>
            }
          </section>

          {past && past.length > 0 && (
            <section>
              <h2>Past</h2>
              {past.map((b) => <AppointmentCard key={b.id} booking={b} />)}
            </section>
          )}
        </>
      )}
    </main>
  );
}
