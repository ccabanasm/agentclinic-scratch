import { render, screen } from "@testing-library/react";
import { loader } from "~/routes/ailments";
import AilmentsList from "~/components/AilmentsList";
import type { Ailment } from "~/types";

const MOCK_AILMENTS: Ailment[] = [
  { id: 1, name: "Boundary Erosion Disorder", description: "desc 1" },
  { id: 2, name: "Context Collapse", description: "desc 2" },
  { id: 3, name: "Hallucination Spiral", description: "desc 3" },
  { id: 4, name: "Prompt Fatigue", description: "desc 4" },
  { id: 5, name: "Token Anxiety", description: "desc 5" },
];

vi.mock("~/db.server", () => ({
  getAilments: () => MOCK_AILMENTS,
}));

test("loader returns ailments array with correct shape", async () => {
  const result = await loader();
  expect(result.ailments).toHaveLength(5);
  expect(result.ailments[0]).toMatchObject({
    id: expect.any(Number),
    name: expect.any(String),
    description: expect.any(String),
  });
});

test("AilmentsList renders all ailments", () => {
  render(<AilmentsList ailments={MOCK_AILMENTS} />);
  expect(screen.getByRole("heading", { name: "Ailments" })).toBeInTheDocument();
  MOCK_AILMENTS.forEach((a) => expect(screen.getByText(a.name)).toBeInTheDocument());
});
