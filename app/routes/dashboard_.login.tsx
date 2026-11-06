import type { MetaFunction, ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { redirect } from "@remix-run/node";
import { useActionData } from "@remix-run/react";
import { createStaffSession, isStaffAuthenticated } from "~/utils/auth.server";

export const meta: MetaFunction = () => [{ title: "Staff Login — AgentClinic" }];

export async function loader({ request }: LoaderFunctionArgs) {
  if (await isStaffAuthenticated(request)) return redirect("/dashboard");
  return null;
}

export async function action({ request }: ActionFunctionArgs) {
  const form = await request.formData();
  const password = form.get("password");

  if (password === process.env.STAFF_PASSWORD) {
    return createStaffSession("/dashboard");
  }

  return { error: "Invalid password." };
}

export default function DashboardLoginRoute() {
  const actionData = useActionData<typeof action>();

  return (
    <main className="login-page">
      <article>
        <h2>Staff Login</h2>
        <form method="post">
          <label>
            Password
            <input type="password" name="password" autoComplete="current-password" required />
          </label>
          {actionData?.error && <small>{actionData.error}</small>}
          <button type="submit">Sign In</button>
        </form>
      </article>
    </main>
  );
}
