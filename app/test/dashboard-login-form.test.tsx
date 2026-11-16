import { render, screen } from "@testing-library/react";
import DashboardLoginRoute from "~/routes/dashboard_.login";

const useActionData = vi.fn();

vi.mock("@remix-run/react", () => ({
  useActionData: () => useActionData(),
}));

describe("staff login form", () => {
  it("marks the password field invalid and describes it by the error", () => {
    useActionData.mockReturnValue({ error: "Invalid password." });
    render(<DashboardLoginRoute />);
    const input = screen.getByLabelText(/Password/);
    expect(input).toHaveAttribute("aria-invalid", "true");
    const message = screen.getByText("Invalid password.");
    expect(message.id).not.toBe("");
    expect(input).toHaveAttribute("aria-describedby", message.id);
  });

  it("focuses the password field when the login failed", () => {
    useActionData.mockReturnValue({ error: "Invalid password." });
    render(<DashboardLoginRoute />);
    expect(screen.getByLabelText(/Password/)).toHaveFocus();
  });

  it("leaves the password field unmarked before a failed attempt", () => {
    useActionData.mockReturnValue(undefined);
    render(<DashboardLoginRoute />);
    const input = screen.getByLabelText(/Password/);
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveAttribute("aria-describedby");
    expect(input).not.toHaveFocus();
  });

  it("has exactly one level-1 heading and it is named Staff Login", () => {
    useActionData.mockReturnValue(undefined);
    render(<DashboardLoginRoute />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Staff Login" })).toBeInTheDocument();
  });

  it("has no level-2 heading named Staff Login", () => {
    useActionData.mockReturnValue(undefined);
    render(<DashboardLoginRoute />);
    expect(screen.queryByRole("heading", { level: 2, name: "Staff Login" })).toBeNull();
  });

  it("keeps exactly one level-1 heading after a failed login", () => {
    useActionData.mockReturnValue({ error: "Invalid password." });
    render(<DashboardLoginRoute />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Staff Login" })).toBeInTheDocument();
    expect(screen.getByText("Invalid password.")).toBeInTheDocument();
  });
});
