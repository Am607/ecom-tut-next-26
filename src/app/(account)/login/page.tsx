import { Suspense } from "react";

import { AuthForm } from "@/components/account/AuthForm";
import { AuthShell } from "@/components/account/AuthShell";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back" subtitle="Sign in with your email and password.">
      <Suspense><AuthForm mode="login" /></Suspense>
    </AuthShell>
  );
}
