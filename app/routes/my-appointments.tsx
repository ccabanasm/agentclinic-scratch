import type { MetaFunction, LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, useRouteError, isRouteErrorResponse } from "@remix-run/react";
import { getAgents, getBookingsByAgentId } from "~/db.server";
import type { Agent, BookingDetail } from "~/types";
import AgentAppointments from "~/components/AgentAppointments";

export const meta: MetaFunction = () => [{ title: "My Appointments — AgentClinic" }];

export async function loader({ request }: LoaderFunctionArgs) {
  const agents = getAgents();
  const url = new URL(request.url);
  const agentIdParam = url.searchParams.get("agentId");

  if (!agentIdParam) {
    return { agents, selectedAgent: null, upcoming: null, past: null };
  }

  const agentId = Number(agentIdParam);
  const selectedAgent = agents.find((a) => a.id === agentId) ?? null;
  if (!selectedAgent) {
    return { agents, selectedAgent: null, upcoming: null, past: null };
  }

  const bookings = getBookingsByAgentId(agentId);
  const now = new Date().toISOString().slice(0, 16); // YYYY-MM-DDTHH:MM

  const upcoming: BookingDetail[] = [];
  const past: BookingDetail[] = [];
  for (const b of bookings) {
    if (b.appointment_at >= now) upcoming.push(b);
    else past.push(b);
  }

  return { agents, selectedAgent, upcoming, past };
}

export default function MyAppointmentsRoute() {
  const { agents, selectedAgent, upcoming, past } = useLoaderData<typeof loader>();
  return (
    <AgentAppointments
      agents={agents}
      selectedAgent={selectedAgent as Agent | undefined}
      upcoming={upcoming as BookingDetail[] | undefined}
      past={past as BookingDetail[] | undefined}
    />
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error) && error.status === 404
    ? "Page not found."
    : "Something went wrong. Please try again.";
  return <main><h1>{message}</h1><a href="/">Go home</a></main>;
}
