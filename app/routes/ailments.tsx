import type { MetaFunction } from "@remix-run/node";
import { useLoaderData, useRouteError, isRouteErrorResponse } from "@remix-run/react";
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

export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error) && error.status === 404
    ? "Page not found."
    : "Something went wrong. Please try again.";
  return <main><h1>{message}</h1><a href="/">Go home</a></main>;
}
