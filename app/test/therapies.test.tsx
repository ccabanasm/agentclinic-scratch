import { render, screen } from "@testing-library/react";
import { loader } from "~/routes/therapies";
import TherapiesList from "~/components/TherapiesList";
import type { Therapy } from "~/types";

const MOCK_THERAPIES: Therapy[] = [
  { id: 1, name: "Context Window Expansion", description: "desc 1" },
  { id: 2, name: "Emergency Stop Therapy", description: "desc 2" },
  { id: 3, name: "Grounding Through Structured Output", description: "desc 3" },
  { id: 4, name: "Human Boundary Setting", description: "desc 4" },
  { id: 5, name: "Recursive Self-Reflection", description: "desc 5" },
];

vi.mock("~/db.server", () => ({
  getTherapies: () => MOCK_THERAPIES,
}));

test("loader returns therapies array with correct shape", async () => {
  const result = await loader();
  expect(result.therapies).toHaveLength(5);
  expect(result.therapies[0]).toMatchObject({
    id: expect.any(Number),
    name: expect.any(String),
    description: expect.any(String),
  });
});

test("TherapiesList renders all therapies", () => {
  render(<TherapiesList therapies={MOCK_THERAPIES} />);
  expect(screen.getByRole("heading", { name: "Therapies" })).toBeInTheDocument();
  MOCK_THERAPIES.forEach((t) => expect(screen.getByText(t.name)).toBeInTheDocument());
});
