import type { BookingDetail } from "~/types";

const HEADER = ["id", "agent", "ailment", "therapy", "date", "status"];
const APPOINTMENT_AT_SHAPE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

// The booking action only stores this shape, but rows stored before it checked can hold any text,
// including a spreadsheet formula. Mark those so a spreadsheet reads them as text.
function dateField(appointmentAt: string): string {
  return APPOINTMENT_AT_SHAPE.test(appointmentAt) ? appointmentAt : `'${appointmentAt}`;
}

function quoteField(value: string): string {
  if (/[,"\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function byLatestThenHighestId(a: BookingDetail, b: BookingDetail): number {
  if (a.appointment_at !== b.appointment_at) {
    return a.appointment_at < b.appointment_at ? 1 : -1;
  }
  return b.id - a.id;
}

export function buildBookingsCsv(bookings: BookingDetail[]): string {
  const rows = [...bookings].sort(byLatestThenHighestId).map((booking) => [
    String(booking.id),
    booking.agent_name,
    booking.ailment_name,
    booking.therapy_name,
    dateField(booking.appointment_at),
    booking.status,
  ]);
  return [HEADER, ...rows]
    .map((row) => row.map(quoteField).join(",") + "\r\n")
    .join("");
}
