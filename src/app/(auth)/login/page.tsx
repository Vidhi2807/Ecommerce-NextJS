import { Suspense } from "react";
import { isGoogleAuthConfigured } from "@/auth";
import { LoginForm } from "@/components/auth/LoginForm";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const googleEnabled = isGoogleAuthConfigured();

  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-[28px] border border-[#E9E7E1] bg-white" />
      }
    >
      <LoginForm googleEnabled={googleEnabled} />
    </Suspense>
  );
}
