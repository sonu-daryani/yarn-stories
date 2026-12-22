"use client";

import { useActionState } from "react";
import { loginAction, type FormState } from "@/app/actions/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(loginAction, {});
  return (
    <form action={action}>
      {state.error && <div className="form-error" role="alert">{state.error}</div>}
      <label className="field"><span>Email</span><input name="email" type="email" defaultValue={state.email} autoComplete="username" required autoFocus /></label>
      <label className="field"><span>Password</span><input name="password" type="password" autoComplete="current-password" required /></label>
      <button className="primary-button" disabled={pending}>{pending ? "Checking…" : "Continue"}</button>
    </form>
  );
}
