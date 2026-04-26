import { render, screen } from "@testing-library/react";
import Header from "~/components/Header";

test("renders inside a header element", () => {
  const { container } = render(<Header />);
  expect(container.querySelector("header")).toBeInTheDocument();
});

test("displays the clinic name", () => {
  render(<Header />);
  expect(screen.getByText("AgentClinic")).toBeInTheDocument();
});
