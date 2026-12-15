import type { Metadata } from "next";
import Link from "next/link";
import { AuthPage } from "@/components/auth/AuthPage";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <AuthPage variant="sign-in" title="Sign in">
      <SignInForm />
      <p className="mt-7 text-sm text-sumi-soft">
        New here?{" "}
        <Link href="/sign-up" className="xref">
          Create an account
        </Link>
      </p>
    </AuthPage>
  );
}
