import { useNavigation } from "@remix-run/react";
import type { Agent, Ailment, Therapy } from "~/types";

interface Props {
  agents: Agent[];
  ailments: Ailment[];
  therapies: Therapy[];
  errors?: Partial<Record<"agentId" | "ailmentId" | "therapyId" | "appointmentAt", string>>;
  values?: Partial<Record<"agentId" | "ailmentId" | "therapyId" | "appointmentAt", string>>;
}

export default function BookingForm({ agents, ailments, therapies, errors, values }: Props) {
  const navigation = useNavigation();
  const isSubmitting = navigation.state !== "idle";

  return (
    <main>
      <h1>Book an Appointment</h1>
      <form method="post">
        <label>
          Agent
          <select name="agentId" defaultValue={values?.agentId ?? ""} required>
            <option value="" disabled>Select an agent…</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
          {errors?.agentId && <small>{errors.agentId}</small>}
        </label>

        <label>
          Ailment
          <select name="ailmentId" defaultValue={values?.ailmentId ?? ""} required>
            <option value="" disabled>Select an ailment…</option>
            {ailments.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
          {errors?.ailmentId && <small>{errors.ailmentId}</small>}
        </label>

        <label>
          Therapy
          <select name="therapyId" defaultValue={values?.therapyId ?? ""} required>
            <option value="" disabled>Select a therapy…</option>
            {therapies.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          {errors?.therapyId && <small>{errors.therapyId}</small>}
        </label>

        <label>
          Preferred Time
          <input
            type="datetime-local"
            name="appointmentAt"
            defaultValue={values?.appointmentAt ?? ""}
            required
          />
          {errors?.appointmentAt && <small>{errors.appointmentAt}</small>}
        </label>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Book Appointment"}
        </button>
      </form>
    </main>
  );
}
