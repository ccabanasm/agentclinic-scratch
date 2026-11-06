import { useNavigation } from "@remix-run/react";
import type { Agent, Ailment, Therapy } from "~/types";

const FIELDS = ["agentId", "ailmentId", "therapyId", "appointmentAt"] as const;
type Field = (typeof FIELDS)[number];

interface Props {
  agents: Agent[];
  ailments: Ailment[];
  therapies: Therapy[];
  errors?: Partial<Record<Field, string>>;
  values?: Partial<Record<Field, string>>;
}

export default function BookingForm({ agents, ailments, therapies, errors, values }: Props) {
  const navigation = useNavigation();
  const isSubmitting = navigation.state !== "idle";
  const firstInvalid = FIELDS.find((f) => errors?.[f]);

  // aria-invalid and aria-describedby for a field with an error, and focus on the first of them.
  const invalidProps = (field: Field) =>
    errors?.[field]
      ? { "aria-invalid": true as const, "aria-describedby": `${field}-error`, autoFocus: field === firstInvalid }
      : {};
  const errorText = (field: Field) =>
    errors?.[field] && <small id={`${field}-error`}>{errors[field]}</small>;

  return (
    <main>
      <h1>Book an Appointment</h1>
      <form method="post">
        <label>
          Agent
          <select name="agentId" defaultValue={values?.agentId ?? ""} required {...invalidProps("agentId")}>
            <option value="" disabled>Select an agent…</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
          {errorText("agentId")}
        </label>

        <label>
          Ailment
          <select name="ailmentId" defaultValue={values?.ailmentId ?? ""} required {...invalidProps("ailmentId")}>
            <option value="" disabled>Select an ailment…</option>
            {ailments.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
          {errorText("ailmentId")}
        </label>

        <label>
          Therapy
          <select name="therapyId" defaultValue={values?.therapyId ?? ""} required {...invalidProps("therapyId")}>
            <option value="" disabled>Select a therapy…</option>
            {therapies.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          {errorText("therapyId")}
        </label>

        <label>
          Preferred Time
          <input
            type="datetime-local"
            name="appointmentAt"
            defaultValue={values?.appointmentAt ?? ""}
            max="9999-12-31T23:59"
            required
            {...invalidProps("appointmentAt")}
          />
          {errorText("appointmentAt")}
        </label>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Book Appointment"}
        </button>
      </form>
    </main>
  );
}
