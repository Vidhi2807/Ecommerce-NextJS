import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const dynamic = "force-dynamic";

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 animate-pulse rounded-[28px] border border-[#E9E7E1] bg-white" />
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
