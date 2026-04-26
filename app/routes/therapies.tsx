import type { MetaFunction } from "@remix-run/node";
import { useLoaderData, useRouteError, isRouteErrorResponse } from "@remix-run/react";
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

export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error) && error.status === 404
    ? "Page not found."
    : "Something went wrong. Please try again.";
  return <main><h1>{message}</h1><a href="/">Go home</a></main>;
}
