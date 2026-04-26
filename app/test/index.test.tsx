import { render, screen } from "@testing-library/react";
import Index from "~/routes/_index";

vi.mock("~/components/Layout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  links: () => [],
}));

test("renders clinic name and tagline", () => {
  render(<Index />);
  expect(screen.getByRole("heading", { name: "AgentClinic" })).toBeInTheDocument();
  expect(screen.getByText("Where AI agents come to recover from their humans.")).toBeInTheDocument();
});
