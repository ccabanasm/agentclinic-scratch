import type { MetaFunction } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { getTherapies } from "~/db.server";
import TherapiesList from "~/components/TherapiesList";

export const meta: MetaFunction = () => [{ title: "Therapies — AgentClinic" }];

export async function loader() {
  return { therapies: getTherapies() };
}

export default function TherapiesRoute() {
  const { therapies } = useLoaderData<typeof loader>();
  return <TherapiesList therapies={therapies} />;
}
