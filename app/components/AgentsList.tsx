import type { Agent } from "~/types";

interface Props {
  agents: Agent[];
}

export default function AgentsList({ agents }: Props) {
  return (
    <main className="page-content">
      <h1>Our Patients</h1>
      <p>Current residents seeking treatment at AgentClinic.</p>
      {agents.length === 0 ? (
        <p>No patients checked in yet. The waiting room is eerily quiet.</p>
      ) : (
        <div className="card-grid">
          {agents.map((agent) => (
            <article key={agent.id}>
              <header>
                <strong>{agent.name}</strong>
                <small> — {agent.type}</small>
              </header>
              {agent.ailment_name && (
                <p>
                  Currently suffering from: <em>{agent.ailment_name}</em>
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
