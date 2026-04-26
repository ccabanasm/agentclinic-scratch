import type { MetaFunction } from "@remix-run/node";
import { useLoaderData, useRouteError, isRouteErrorResponse } from "@remix-run/react";
import { getAgents } from "~/db.server";
import AgentsList from "~/components/AgentsList";

export const meta: MetaFunction = () => [{ title: "Agents — AgentClinic" }];

export async function loader() {
  return { agents: getAgents() };
}

export default function AgentsRoute() {
  const { agents } = useLoaderData<typeof loader>();
  return <AgentsList agents={agents} />;
}

export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error) && error.status === 404
    ? "Page not found."
    : "Something went wrong. Please try again.";
  return <main><h1>{message}</h1><a href="/">Go home</a></main>;
}
