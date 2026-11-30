import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { getSessionFromCookies } from "@/lib/auth/session";

export default async function PainelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authed = await getSessionFromCookies();
  if (!authed) {
    redirect("/login");
  }

  return <AppShell>{children}</AppShell>;
}