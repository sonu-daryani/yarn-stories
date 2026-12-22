"use client";

import { useActionState, useState } from "react";
import { mfaAction, type FormState } from "@/app/actions/auth";

export function MfaForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(mfaAction, {});
  const [recovery, setRecovery] = useState(false);
  return (
    <form action={action}>
      <input type="hidden" name="mode" value={recovery ? "recovery" : "totp"} />
      {state.error && <div className="form-error" role="alert">{state.error}</div>}
      <label className="field">
        <span>{recovery ? "Recovery code" : "6-digit code"}</span>
        <input
          key={recovery ? "r" : "t"}
          className={recovery ? "" : "code"}
          name="code"
          inputMode={recovery ? "text" : "numeric"}
          autoComplete="one-time-code"
          maxLength={recovery ? 12 : 7}
          required
          autoFocus
        />
        {recovery && <small>Each recovery code works once.</small>}
      </label>
      <button className="primary-button" disabled={pending}>{pending ? "Checking…" : "Sign in"}</button>
      <div className="auth-links">
        <button type="button" className="link-button" onClick={() => setRecovery(!recovery)}>
          {recovery ? "Use the authenticator app" : "Lost your phone? Use a recovery code"}
        </button>
      </div>
    </form>
  );
}
