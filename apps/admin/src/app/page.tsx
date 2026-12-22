import { redirect } from "next/navigation";
import { config } from "@/server/config";
import { currentSession } from "@/server/session";

export default async function Home() {
  if (config() && (await currentSession())) redirect("/portal");
  redirect("/login");
}
