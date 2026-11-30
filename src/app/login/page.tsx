import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-full flex-1 items-center justify-center bg-gradient-to-b from-background to-muted/50 p-6">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Carregando…</p>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}