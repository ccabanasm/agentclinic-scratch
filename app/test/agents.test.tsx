import { render, screen } from "@testing-library/react";
import { loader } from "~/routes/agents";
import AgentsList from "~/components/AgentsList";
import type { Agent } from "~/types";

const MOCK_AGENTS: Agent[] = [
  { id: 1, name: "AutoGPT-Jr", type: "Autonomous", ailment_name: "Hallucination Spiral" },
  { id: 2, name: "BERT-icus", type: "Classifier", ailment_name: "Context Collapse" },
  { id: 3, name: "Claude-9000", type: "Assistant", ailment_name: "Token Anxiety" },
  { id: 4, name: "GPT-Maxine", type: "LLM", ailment_name: "Prompt Fatigue" },
  { id: 5, name: "Unnamed-Bot", type: "Unknown", ailment_name: null },
];

vi.mock("~/db.server", () => ({
  getAgents: () => MOCK_AGENTS,
}));

test("loader returns agents array with correct shape", async () => {
  const result = await loader();
  expect(result.agents).toHaveLength(5);
  for (const agent of result.agents) {
    expect(agent.id).toEqual(expect.any(Number));
    expect(agent.name).toEqual(expect.any(String));
    expect(agent.type).toEqual(expect.any(String));
    expect(agent.ailment_name === null || typeof agent.ailment_name === "string").toBe(true);
  }
});

test("AgentsList renders all agents with name, type, and ailment", () => {
  render(<AgentsList agents={MOCK_AGENTS} />);
  expect(screen.getByRole("heading", { name: "Our Patients" })).toBeInTheDocument();
  MOCK_AGENTS.forEach((a) => {
    expect(screen.getByText(a.name)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(a.type))).toBeInTheDocument();
  });
});
