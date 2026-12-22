"use client";

import { useActionState, useState } from "react";
import { changePasswordAction, updateProfileAction, type AccountState } from "@/app/actions/account";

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

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState<AccountState, FormData>(updateProfileAction, {});
  const [typed, setTyped] = useState(email);
  const changing = typed.trim().toLowerCase() !== email;
  return (
    <form action={action}>
      {state.error && <div className="form-error" role="alert">{state.error}</div>}
      {state.ok && <div className="form-ok">{state.ok}</div>}
      <label className="field"><span>Name</span><input name="name" defaultValue={name} autoComplete="name" required /></label>
      <label className="field"><span>Email (your sign-in name)</span><input name="email" type="email" defaultValue={email} onChange={(e) => setTyped(e.target.value)} autoComplete="username" required /></label>
      {changing && (
        <>
          <label className="field"><span>Current password</span><input name="current" type="password" autoComplete="current-password" required /><small>Needed because the email is changing.</small></label>
          <label className="field"><span>Authenticator code</span><input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required /></label>
        </>
      )}
      <button className="primary-button" disabled={pending}>{pending ? "Saving…" : "Save profile"}</button>
    </form>
  );
}
