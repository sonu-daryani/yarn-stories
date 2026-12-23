"use client";

import { useActionState } from "react";
import { inviteAction, resendInviteAction, setActiveAction, type TeamState } from "@/app/actions/team";

export function InviteForm() {
  const [state, action, pending] = useActionState<TeamState, FormData>(inviteAction, {});
  return (
    <form action={action}>
      {state.error && <div className="form-error" role="alert">{state.error}</div>}
      {state.ok && <div className="form-ok">{state.ok}{state.link && <div className="invite-link">{state.link}</div>}</div>}
      <div className="inline-form">
        <label className="field"><span>Email</span><input name="email" type="email" required /></label>
        <label className="field"><span>Role</span><select name="role" defaultValue="EDITOR"><option value="ADMIN">Admin</option><option value="EDITOR">Editor</option><option value="SUPPORT">Support</option></select></label>
        <label className="field"><span>Your 6-digit code</span><input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required /></label>
        <button className="primary-button" disabled={pending}>{pending ? "…" : "Create invite"}</button>
      </div>
    </form>
  );
}

export function ActiveForm({ id, active }: { id: string; active: boolean }) {
  const [state, action, pending] = useActionState<TeamState, FormData>(setActiveAction, {});
  return (
    <form action={action} className="row-actions">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="active" value={active ? "0" : "1"} />
      <input className="small-button" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} placeholder="Code" aria-label="Authenticator code" required />
      <button className={`small-button ${active ? "danger" : ""}`} disabled={pending}>{active ? "Disable" : "Enable"}</button>
      {state.error && <span className="muted" role="alert">{state.error}</span>}
      {state.ok && <span className="muted">{state.ok}</span>}
    </form>
  );
}

export function ResendForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState<TeamState, FormData>(resendInviteAction, {});
  return (
    <form action={action} className="row-actions">
      <input type="hidden" name="id" value={id} />
      <input className="small-button" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} placeholder="Code" aria-label="Authenticator code" required />
      <button className="small-button" disabled={pending}>{pending ? "…" : "Resend"}</button>
      {state.error && <span className="muted" role="alert">{state.error}</span>}
      {state.ok && <span className="muted">{state.ok}{state.link && <span className="invite-link">{state.link}</span>}</span>}
    </form>
  );
}
