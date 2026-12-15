import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { AuthStage } from "./AuthStage";
import { PageTransition } from "@/components/PageTransition";
import { getCurrentUser } from "@/lib/auth/session";

/** Signed-in visitors have no use for the sign-in and sign-up pages. */
async function RedirectIfSignedIn() {
  if (await getCurrentUser()) redirect("/");
  return null;
}

export function AuthPage({
  title,
  variant,
  children,
}: {
  title: string;
  variant: "sign-in" | "sign-up";
  children: ReactNode;
}) {
  return (
    <PageTransition>
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
      <AuthStage variant={variant}>
        <div className="sheet p-6 sm:p-9">
          <h1 className="mb-7 text-3xl">{title}</h1>
          {children}
        </div>
      </AuthStage>
    </PageTransition>
  );
}
