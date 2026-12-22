"use client";

import { useActionState } from "react";
import { setupPasswordAction, setupVerifyAction, type SetupState } from "@/app/actions/setup";

// Always mounted, even after the invite is used up. Creating the account consumes the
// invite and the page re-renders, and the recovery codes must survive that re-render.
export function SetupForms({ token, invite }: { token: string; invite: { email: string; role: string } | null }) {
  const [first, firstAction, firstPending] = useActionState<SetupState, FormData>(setupPasswordAction, {});
  const [second, secondAction, secondPending] = useActionState<SetupState, FormData>(setupVerifyAction, {});

  if (second.step === "codes" && second.codes) {
    return (
      <div>
        <h1>Save your recovery codes</h1>
        <p className="lead">If you lose your phone, each of these codes signs you in once. They are shown only now. Store them somewhere safe, away from this device.</p>
        <div className="codes">{second.codes.map((c) => <span key={c}>{c}</span>)}</div>
        <a className="primary-button" href="/portal">I have saved them, open the portal</a>
      </div>
    );
  }

  if (!invite) {
    return (
      <>
        <h1>Invite not valid</h1>
        <p className="lead">This link has expired or was already used. Ask the owner to send a new one.</p>
      </>
    );
  }
  const { email, role } = invite;

  if (first.step === "authenticator" && first.qr) {
    return (
      <form action={secondAction}>
        <input type="hidden" name="token" value={token} />
        <h1>Connect your authenticator</h1>
        <p className="lead">Scan this with Google Authenticator, 1Password, Authy or a similar app, then type the 6-digit code it shows.</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="qr" src={first.qr} alt="QR code for the authenticator app" width={200} height={200} />
        <p className="muted">Cannot scan? Enter this key by hand:</p>
        <div className="secret-box">{first.secret}</div>
        {second.error && <div className="form-error" role="alert">{second.error}</div>}
        <label className="field"><span>6-digit code</span><input className="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required autoFocus /></label>
        <button className="primary-button" disabled={secondPending}>{secondPending ? "Checking…" : "Finish setup"}</button>
      </form>
    );
  }

  return (
    <form action={firstAction}>
      <input type="hidden" name="token" value={token} />
      <h1>Set up your account</h1>
      <p className="lead">You are joining as <b>{role.toLowerCase()}</b> with <b>{email}</b>.</p>
      {first.error && <div className="form-error" role="alert">{first.error}</div>}
      <label className="field"><span>Your name</span><input name="name" autoComplete="name" required autoFocus /></label>
      <label className="field"><span>Password</span><input name="password" type="password" autoComplete="new-password" minLength={12} required /><small>At least 12 characters. A passphrase of four or five words works well.</small></label>
      <label className="field"><span>Repeat password</span><input name="confirm" type="password" autoComplete="new-password" minLength={12} required /></label>
      <button className="primary-button" disabled={firstPending}>{firstPending ? "Checking…" : "Continue"}</button>
    </form>
  );
}
