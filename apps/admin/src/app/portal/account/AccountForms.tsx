"use client";

import { useActionState } from "react";
import { changePasswordAction, type AccountState } from "@/app/actions/account";

export function PasswordForm() {
  const [state, action, pending] = useActionState<AccountState, FormData>(changePasswordAction, {});
  return (
    <form action={action} key={state.ok ? "done" : "form"}>
      {state.error && <div className="form-error" role="alert">{state.error}</div>}
      {state.ok && <div className="form-ok">{state.ok}</div>}
      <label className="field"><span>Current password</span><input name="current" type="password" autoComplete="current-password" required /></label>
      <label className="field"><span>New password</span><input name="next" type="password" autoComplete="new-password" minLength={12} required /></label>
      <label className="field"><span>Repeat new password</span><input name="confirm" type="password" autoComplete="new-password" minLength={12} required /></label>
      <label className="field"><span>Authenticator code</span><input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required /></label>
      <button className="primary-button" disabled={pending}>{pending ? "Saving…" : "Change password"}</button>
    </form>
  );
}
