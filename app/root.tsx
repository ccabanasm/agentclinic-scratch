import { Links, Meta, Outlet, Scripts, ScrollRestoration, useRouteError, isRouteErrorResponse } from "@remix-run/react";
import type { LinksFunction } from "@remix-run/node";
import NavDrawer from "~/components/NavDrawer";
import Footer from "~/components/Footer";
import picoCss from "@picocss/pico/css/pico.min.css?url";
import appCss from "~/styles/app.css?url";

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: picoCss },
  { rel: "stylesheet", href: appCss },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <>
      <NavDrawer />
      <Outlet />
      <Footer />
    </>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} — ${error.statusText}`
    : error instanceof Error
    ? error.message
    : "Something went wrong.";

  return (
    <main className="page-content">
      <h1>AgentClinic is experiencing technical difficulties</h1>
      <p>Our on-call technician has been paged. In the meantime:</p>
      <pre><code>{message}</code></pre>
    </main>
  );
}
