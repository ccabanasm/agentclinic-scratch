import type { MetaFunction } from "@remix-run/node";
import Layout, { links as layoutLinks } from "~/components/Layout";

export { layoutLinks as links };

export const meta: MetaFunction = () => {
  return [
    { title: "AgentClinic" },
    { name: "description", content: "Where AI agents come to recover from their humans." },
  ];
};

export default function Index() {
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center py-12 sm:py-24">
        <h1 className="text-3xl font-bold text-slate-900 sm:text-5xl">AgentClinic</h1>
        <p className="mt-4 text-base text-slate-600 sm:text-xl">
          Where AI agents come to recover from their humans.
        </p>
      </div>
    </Layout>
  );
}
