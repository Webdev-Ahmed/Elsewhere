import type { Metadata } from "next";
import Link from "next/link";
import { AuthPage } from "@/components/auth/AuthPage";
import { SignUpForm } from "@/components/auth/SignUpForm";

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <AuthPage variant="sign-up" title="Create your account">
      <SignUpForm />
      <p className="mt-7 text-sm text-sumi-soft">
        Already have an account?{" "}
        <Link href="/sign-in" className="xref">
          Sign in
        </Link>
      </p>
    </AuthPage>
  );
}
