import type { MetaFunction } from "@remix-run/node";
import { useRouteError, isRouteErrorResponse } from "@remix-run/react";
import HomePage from "~/components/HomePage";

export const meta: MetaFunction = () => [
  { title: "AgentClinic" },
  { name: "description", content: "Where AI agents come to recover from their humans." },
];

export default function Index() {
  return <HomePage />;
}

export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error) && error.status === 404
    ? "Page not found."
    : "Something went wrong. Please try again.";
  return <main><h1>{message}</h1><a href="/">Go home</a></main>;
}
