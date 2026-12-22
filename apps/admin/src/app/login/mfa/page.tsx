import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { readPending } from "@/server/pending";
import { MfaForm } from "./MfaForm";

export const metadata: Metadata = { title: "Verify" };

export default async function MfaPage() {
  if (!(await readPending())) redirect("/login");
  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <div className="auth-brand"><span className="brand-mark">ks</span><span className="brand-name">yarn tales<small>STUDIO ADMIN</small></span></div>
        <h1>Enter your code</h1>
        <p className="lead">Open your authenticator app and type the 6-digit code for KS Yarn Tales Admin.</p>
        <MfaForm />
        <div className="auth-links"><a href="/login">Start over</a></div>
      </div>
    </main>
  );
}
