import type { BookingDetail } from "~/types";

const HEADER = ["id", "agent", "ailment", "therapy", "date", "status"];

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
    booking.appointment_at,
    booking.status,
  ]);
  return [HEADER, ...rows]
    .map((row) => row.map(quoteField).join(",") + "\r\n")
    .join("");
}
