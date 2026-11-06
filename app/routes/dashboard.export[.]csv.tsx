import { getAllBookings } from "~/db.server";
import { buildBookingsCsv } from "~/utils/csv";

export async function loader() {
  const csv = buildBookingsCsv(getAllBookings());
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bookings-${date}.csv"`,
    },
  });
}
