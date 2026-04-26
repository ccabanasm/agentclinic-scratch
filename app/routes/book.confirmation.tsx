import type { MetaFunction, LoaderFunctionArgs } from "@remix-run/node";
import { data } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { getBookingById } from "~/db.server";
import BookingConfirmation from "~/components/BookingConfirmation";

export const meta: MetaFunction = () => [{ title: "Booking Confirmed — AgentClinic" }];

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const id = Number(url.searchParams.get("id"));
  if (!id) throw data("Not Found", { status: 404 });

  const booking = getBookingById(id);
  if (!booking) throw data("Not Found", { status: 404 });

  return { booking };
}

export default function BookConfirmationRoute() {
  const { booking } = useLoaderData<typeof loader>();
  return <BookingConfirmation booking={booking} />;
}
