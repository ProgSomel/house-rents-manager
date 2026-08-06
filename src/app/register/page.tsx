import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Register — House Rents Manager" };

export default function RegisterPage() {
  return (
    <AuthShell title="Create an account" description="Start managing your houses and rooms.">
      <RegisterForm />
    </AuthShell>
  );
}
