import { render, screen } from "@testing-library/react";
import Layout from "~/components/Layout";

test("renders header, main, and footer regions", () => {
  const { container } = render(<Layout>content</Layout>);
  expect(container.querySelector("header")).toBeInTheDocument();
  expect(container.querySelector("main")).toBeInTheDocument();
  expect(container.querySelector("footer")).toBeInTheDocument();
});

test("renders children inside main", () => {
  render(<Layout><p>page content</p></Layout>);
  const main = screen.getByRole("main");
  expect(main).toContainElement(screen.getByText("page content"));
});
