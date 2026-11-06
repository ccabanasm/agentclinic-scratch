import type { MetaFunction, ActionFunctionArgs } from "@remix-run/node";
import { redirect } from "@remix-run/node";
import { useLoaderData, useActionData, useRouteError, isRouteErrorResponse } from "@remix-run/react";
import { getAgents, getAilments, getTherapies, createBooking } from "~/db.server";
import BookingForm from "~/components/BookingForm";

export const meta: MetaFunction = () => [{ title: "Book Appointment — AgentClinic" }];

export async function loader() {
  return {
    agents: getAgents(),
    ailments: getAilments(),
    therapies: getTherapies(),
  };
}

const APPOINTMENT_AT_SHAPE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

type FieldErrors = Partial<Record<"agentId" | "ailmentId" | "therapyId" | "appointmentAt", string>>;

export async function action({ request }: ActionFunctionArgs) {
  const form = await request.formData();
  const agentId = form.get("agentId");
  const ailmentId = form.get("ailmentId");
  const therapyId = form.get("therapyId");
  const appointmentAt = form.get("appointmentAt");

  const errors: FieldErrors = {};
  if (!agentId) errors.agentId = "Please select an agent.";
  if (!ailmentId) errors.ailmentId = "Please select an ailment.";
  if (!therapyId) errors.therapyId = "Please select a therapy.";
  if (typeof appointmentAt !== "string" || !APPOINTMENT_AT_SHAPE.test(appointmentAt)) errors.appointmentAt = "Please choose a date and time.";

  if (Object.keys(errors).length > 0) {
    return {
      errors,
      values: {
        agentId: agentId?.toString(),
        ailmentId: ailmentId?.toString(),
        therapyId: therapyId?.toString(),
        appointmentAt: appointmentAt?.toString(),
      },
    };
  }

  const id = createBooking({
    agentId: Number(agentId),
    ailmentId: Number(ailmentId),
    therapyId: Number(therapyId),
    appointmentAt: appointmentAt!.toString(),
  });

  return redirect(`/book/confirmation?id=${id}`);
}

export default function BookRoute() {
  const { agents, ailments, therapies } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  return (
    <BookingForm
      agents={agents}
      ailments={ailments}
      therapies={therapies}
      errors={actionData?.errors}
      values={actionData?.values}
    />
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error) && error.status === 404
    ? "Page not found."
    : "Something went wrong. Please try again.";
  return <main><h1>{message}</h1><a href="/">Go home</a></main>;
}
