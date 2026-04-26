import type { LinksFunction } from "@remix-run/node";
import stylesheet from "~/styles/layout.css?url";
import Header from "./Header";
import Main from "./Main";
import Footer from "./Footer";

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: stylesheet },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="layout">
      <Header />
      <Main>{children}</Main>
      <Footer />
    </div>
  );
}
