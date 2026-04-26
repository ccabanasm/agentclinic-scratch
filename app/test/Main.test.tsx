import { render, screen } from "@testing-library/react";
import Main from "~/components/Main";

test("renders inside a main element", () => {
  const { container } = render(<Main>content</Main>);
  expect(container.querySelector("main")).toBeInTheDocument();
});

test("renders children", () => {
  render(<Main><p>hello</p></Main>);
  expect(screen.getByText("hello")).toBeInTheDocument();
});
