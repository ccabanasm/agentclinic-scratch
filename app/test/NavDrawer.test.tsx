import { render, screen } from "@testing-library/react";
import NavDrawer from "~/components/NavDrawer";

vi.mock("@remix-run/react", () => ({
  Link: ({ to, children }: { to: string; children: React.ReactNode }) => (
    <a href={to}>{children}</a>
  ),
}));

test("renders inside a header element", () => {
  const { container } = render(<NavDrawer />);
  expect(container.querySelector("header")).toBeInTheDocument();
});

test("displays the clinic name", () => {
  render(<NavDrawer />);
  expect(screen.getByText("AgentClinic")).toBeInTheDocument();
});

test("has a menu toggle button", () => {
  render(<NavDrawer />);
  expect(screen.getByRole("button", { name: /open menu/i })).toBeInTheDocument();
});

test("drawer is closed by default", () => {
  render(<NavDrawer />);
  const drawer = document.getElementById("nav-drawer");
  expect(drawer?.getAttribute("data-open")).toBe("false");
});
