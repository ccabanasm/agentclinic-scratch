import type { MetaFunction } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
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
