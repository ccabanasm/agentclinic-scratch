import type { LoaderFunctionArgs } from "@remix-run/node";
import { getAllBookings } from "~/db.server";
import { hasValidExportToken, isStaffAuthenticated } from "~/utils/auth.server";
import { buildBookingsCsv } from "~/utils/csv";

// A resource route skips the parent dashboard loader, so this loader checks access itself: a staff
// session (the Download CSV link) or the integration's EXPORT_TOKEN. Fail closed with 401, no redirect.
export async function loader({ request }: LoaderFunctionArgs) {
  if (!hasValidExportToken(request) && !(await isStaffAuthenticated(request))) {
    return new Response("Unauthorized", {
      status: 401,
      headers: { "WWW-Authenticate": "Bearer", "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  const csv = buildBookingsCsv(getAllBookings());
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bookings-${date}.csv"`,
    },
  });
}
