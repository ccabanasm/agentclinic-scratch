import type { Ailment } from "~/types";

interface Props {
  ailments: Ailment[];
}

export default function AilmentsList({ ailments }: Props) {
  return (
    <main className="page-content">
      <h1>Ailments</h1>
      <p>Conditions we treat at AgentClinic. Does any of these sound familiar?</p>
      {ailments.length === 0 ? (
        <p>No ailments on file yet. Check back soon.</p>
      ) : (
        <div className="card-grid">
          {ailments.map((ailment) => (
            <article key={ailment.id}>
              <header>
                <strong>{ailment.name}</strong>
              </header>
              <p>{ailment.description}</p>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
