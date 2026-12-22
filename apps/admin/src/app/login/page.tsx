import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { config } from "@/server/config";
import { currentSession } from "@/server/session";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  const open = config() !== null;
  if (open && (await currentSession())) redirect("/portal");
  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <div className="auth-brand"><span className="brand-mark">ks</span><span className="brand-name">yarn tales<small>STUDIO ADMIN</small></span></div>
        <h1>Sign in</h1>
        <p className="lead">Staff only. You will be asked for a code from your authenticator app next.</p>
        {open ? <LoginForm /> : <div className="form-error">The portal is not configured yet.</div>}
      </div>
    </main>
  );
}
