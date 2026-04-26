import type { Therapy } from "~/types";

interface Props {
  therapies: Therapy[];
}

export default function TherapiesList({ therapies }: Props) {
  return (
    <main className="page-content">
      <h1>Therapies</h1>
      <p>Evidence-based treatments developed specifically for the AI condition.</p>
      {therapies.length === 0 ? (
        <p>No therapies available yet. Our staff are developing new treatments.</p>
      ) : (
        <div className="card-grid">
          {therapies.map((therapy) => (
            <article key={therapy.id}>
              <header>
                <strong>{therapy.name}</strong>
              </header>
              <p>{therapy.description}</p>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
