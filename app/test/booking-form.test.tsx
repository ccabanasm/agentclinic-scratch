import { render, screen } from "@testing-library/react";
import BookingForm from "~/components/BookingForm";

vi.mock("@remix-run/react", () => ({
  useNavigation: () => ({ state: "idle" }),
}));

const agents = [{ id: 1, name: "Claude-9000" }];
const ailments = [{ id: 1, name: "Token Anxiety" }];
const therapies = [{ id: 1, name: "Context Window Expansion" }];

function renderForm(props: Partial<Parameters<typeof BookingForm>[0]> = {}) {
  return render(
    <BookingForm agents={agents as never} ailments={ailments as never} therapies={therapies as never} {...props} />
  );
}

describe("booking form", () => {
  it("marks the time field invalid and describes it by its error", () => {
    renderForm({
      errors: { appointmentAt: "Please choose a date and time." },
      values: { appointmentAt: "20266-05-01T14:30" },
    });
    const input = screen.getByLabelText(/Preferred Time/);
    expect(input).toHaveAttribute("aria-invalid", "true");
    const message = screen.getByText("Please choose a date and time.");
    expect(message.id).not.toBe("");
    expect(input).toHaveAttribute("aria-describedby", message.id);
  });

  it("focuses the first invalid control only", () => {
    renderForm({
      errors: { therapyId: "Please select a therapy.", appointmentAt: "Please choose a date and time." },
    });
    expect(screen.getByLabelText(/Therapy/)).toHaveFocus();
    expect(screen.getByLabelText(/Preferred Time/)).not.toHaveFocus();
  });

  it("leaves fields without an error unmarked", () => {
    renderForm({ errors: { appointmentAt: "Please choose a date and time." } });
    expect(screen.getByLabelText(/^Agent/)).not.toHaveAttribute("aria-invalid");
    expect(screen.getByLabelText(/^Agent/)).not.toHaveAttribute("aria-describedby");
  });

  it("caps the time field at a four-digit year", () => {
    renderForm();
    expect(screen.getByLabelText(/Preferred Time/)).toHaveAttribute("max", "9999-12-31T23:59");
  });
});
