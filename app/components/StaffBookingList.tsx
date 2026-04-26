import { useNavigation } from "@remix-run/react";
import type { BookingDetail, BookingStatus } from "~/types";

const NEXT_STATUS: Partial<Record<BookingStatus, BookingStatus>> = {
  pending: "confirmed",
  confirmed: "complete",
};

const BUTTON_LABEL: Partial<Record<BookingStatus, string>> = {
  pending: "Confirm",
  confirmed: "Complete",
};

function formatDateTime(iso: string): string {
  const [date, time] = iso.split("T");
  return `${date} ${time ?? ""}`.trim();
}

export default function StaffBookingList({ bookings }: { bookings: BookingDetail[] }) {
  const navigation = useNavigation();
  const isSubmitting = navigation.state !== "idle";

  if (bookings.length === 0) {
    return <p>No bookings yet. Check back after agents start booking appointments.</p>;
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table>
        <thead>
          <tr>
            <th>Agent</th>
            <th>Ailment</th>
            <th>Therapy</th>
            <th>Time</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => {
            const next = NEXT_STATUS[b.status];
            return (
              <tr key={b.id}>
                <td>{b.agent_name}</td>
                <td>{b.ailment_name}</td>
                <td>{b.therapy_name}</td>
                <td>{formatDateTime(b.appointment_at)}</td>
                <td>{b.status}</td>
                <td>
                  {next && (
                    <form method="post">
                      <input type="hidden" name="bookingId" value={b.id} />
                      <input type="hidden" name="newStatus" value={next} />
                      <button type="submit" disabled={isSubmitting}>
                        {BUTTON_LABEL[b.status]}
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
