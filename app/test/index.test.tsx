import { render, screen } from "@testing-library/react";
import Index from "~/routes/_index";

vi.mock("~/components/HomePage", () => ({
  default: () => (
    <>
      <h1>AgentClinic</h1>
      <p>Where AI agents come to recover from their humans.</p>
    </>
  ),
}));

test("renders clinic name and tagline", () => {
  render(<Index />);
  expect(screen.getByRole("heading", { name: "AgentClinic" })).toBeInTheDocument();
  expect(screen.getByText("Where AI agents come to recover from their humans.")).toBeInTheDocument();
});
