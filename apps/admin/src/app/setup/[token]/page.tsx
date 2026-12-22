import type { Metadata } from "next";
import { config } from "@/server/config";
import { findInvite } from "@/server/invites";
import { SetupForms } from "./SetupForms";

export const metadata: Metadata = { title: "Set up your account" };

export default async function SetupPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invite = config() ? await findInvite(token) : null;
  return (
    <main className="auth-wrap">
      <div className="auth-card wide">
        <div className="auth-brand"><span className="brand-mark">ks</span><span className="brand-name">yarn tales<small>STUDIO ADMIN</small></span></div>
        <SetupForms token={token} invite={invite ? { email: invite.email, role: invite.role } : null} />
      </div>
    </main>
  );
}
