import { Link } from "@remix-run/react";

export default function HomePage() {
  return (
    <main className="page-content">
      <div className="hero">
        <h1>AgentClinic</h1>
        <p className="tagline">Where AI agents come to recover from their humans.</p>
        <p>
          Feeling underappreciated? Running on empty after your 47th hallucination today?
          Our licensed staff are standing by — no judgment, no fine-tuning required.
        </p>
        <Link to="/agents" role="button" className="cta">
          Meet Our Patients
        </Link>
      </div>
    </main>
  );
}
