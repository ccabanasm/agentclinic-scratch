import type { MetaFunction } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { getAilments } from "~/db.server";
import AilmentsList from "~/components/AilmentsList";

export const meta: MetaFunction = () => [{ title: "Ailments — AgentClinic" }];

export async function loader() {
  return { ailments: getAilments() };
}

export default function AilmentsRoute() {
  const { ailments } = useLoaderData<typeof loader>();
  return <AilmentsList ailments={ailments} />;
}
