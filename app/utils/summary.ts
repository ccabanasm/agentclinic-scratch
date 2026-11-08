import type { BookingDetail, BookingStatus } from "~/types";

const APPOINTMENT_AT_SHAPE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

export interface BookingSummary {
  total: number;
  byStatus: Record<BookingStatus, number>;
  topTherapy: { name: string; count: number } | null;
  nextAppointment: BookingDetail | null;
}

// A booking can be the next appointment when it is still open, its time has the exact shape (so
// string order is time order) and it is not before `now`.
function isCandidate(booking: BookingDetail, now: string): boolean {
  return (
    booking.status !== "complete" &&
    APPOINTMENT_AT_SHAPE.test(booking.appointment_at) &&
    booking.appointment_at >= now
  );
}

function comesBefore(a: BookingDetail, b: BookingDetail): boolean {
  if (a.appointment_at !== b.appointment_at) {
    return a.appointment_at < b.appointment_at;
  }
  return a.id < b.id;
}

// `now` is a plain local time, `YYYY-MM-DDTHH:MM`, like `appointment_at`. Reads the bookings and
// never sorts, splices or assigns to the array or to a booking.
export function summarizeBookings(bookings: BookingDetail[], now: string): BookingSummary {
  const byStatus: Record<BookingStatus, number> = { pending: 0, confirmed: 0, complete: 0 };
  const therapyCounts = new Map<string, number>();

  for (const booking of bookings) {
    if (Object.hasOwn(byStatus, booking.status)) {
      byStatus[booking.status] += 1;
    }
    therapyCounts.set(booking.therapy_name, (therapyCounts.get(booking.therapy_name) ?? 0) + 1);
  }

  let topTherapy: BookingSummary["topTherapy"] = null;
  for (const [name, count] of therapyCounts) {
    if (topTherapy === null || count > topTherapy.count || (count === topTherapy.count && name < topTherapy.name)) {
      topTherapy = { name, count };
    }
  }

  let nextAppointment: BookingDetail | null = null;
  for (const booking of bookings) {
    if (isCandidate(booking, now) && (nextAppointment === null || comesBefore(booking, nextAppointment))) {
      nextAppointment = booking;
    }
  }

  return { total: bookings.length, byStatus, topTherapy, nextAppointment };
}
