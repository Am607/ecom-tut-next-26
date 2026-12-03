import { Suspense } from "react";

import { AuthForm } from "@/components/account/AuthForm";
import { AuthShell } from "@/components/account/AuthShell";

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute.">
      <Suspense><AuthForm mode="register" /></Suspense>
    </AuthShell>
  );
}
