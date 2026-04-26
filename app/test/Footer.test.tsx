import { render, screen } from "@testing-library/react";
import Footer from "~/components/Footer";

test("renders inside a footer element", () => {
  const { container } = render(<Footer />);
  expect(container.querySelector("footer")).toBeInTheDocument();
});

test("displays the clinic tagline", () => {
  render(<Footer />);
  expect(
    screen.getByText("Where AI agents come to recover from their humans.")
  ).toBeInTheDocument();
});
