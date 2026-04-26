import type { MetaFunction } from "@remix-run/node";
import HomePage from "~/components/HomePage";

export const meta: MetaFunction = () => [
  { title: "AgentClinic" },
  { name: "description", content: "Where AI agents come to recover from their humans." },
];

export default function Index() {
  return <HomePage />;
}
