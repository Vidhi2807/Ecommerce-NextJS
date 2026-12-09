"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn, useSession } from "next-auth/react";
import { AlertCircle, ArrowRight, CheckCircle2, Lock, Mail } from "lucide-react";
import { loginWithCredentialsAction } from "@/actions/auth.actions";
import { useToast } from "@/components/ui/Toast";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";

export function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { update: updateSession } = useSession();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const registered = searchParams.get("registered") === "1";
  const { showToast } = useToast();

  const [serverError, setServerError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    setServerError(null);
    const res = await loginWithCredentialsAction(data);
    if (!res.success) {
      setServerError(res.error || "Invalid email or password.");
      return;
    }

    await updateSession();
    showToast("Signed in! Redirecting to LUXORA...", "success");
    let destination = "/";
    if (callbackUrl) {
      if (callbackUrl.startsWith("/") && callbackUrl !== "/login" && callbackUrl !== "/register") {
        destination = callbackUrl;
      } else if (typeof window !== "undefined") {
        try {
          const parsedUrl = new URL(callbackUrl, window.location.origin);
          if (
            parsedUrl.origin === window.location.origin &&
            parsedUrl.pathname !== "/login" &&
            parsedUrl.pathname !== "/register"
          ) {
            destination = `${parsedUrl.pathname}${parsedUrl.search}`;
          }
        } catch {
          destination = "/";
        }
      }
    }
    router.replace(destination);
    router.refresh();
  };

  const handleGoogleSignIn = async () => {
    setServerError(null);
    setGoogleLoading(true);
    await signIn("google", { callbackUrl });
  };

  return (
    <div className="rounded-[28px] border border-[#E9E7E1] bg-white p-8 sm:p-10 space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Client Sign In
        </p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#171717]">
          Welcome to LUXORA
        </h1>
        <p className="mt-1 text-sm text-[#77736D]">
          Sign in to explore the collection, sync your bag, and manage orders.
        </p>
      </div>

      {registered && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>Account created successfully! Please sign in with your email and password.</span>
        </div>
      )}

      {serverError && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#FF623D]/40 bg-[#FF623D]/10 px-4 py-3 text-sm text-[#171717]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF623D]" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
            <input
              type="email"
              autoComplete="email"
              {...register("email")}
              placeholder="ananya@example.com"
              className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] py-3 pl-11 pr-4 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-xs font-medium text-[#FF623D]">{errors.email.message}</p>
          )}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-[#FF623D] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
            <input
              type="password"
              autoComplete="current-password"
              {...register("password")}
              placeholder="••••••••"
              className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] py-3 pl-11 pr-4 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
            />
          </div>
          {errors.password && (
            <p className="mt-1 text-xs font-medium text-[#FF623D]">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#171717] py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#FF623D] disabled:opacity-50"
        >
          {isSubmitting ? "Signing In..." : "Sign In"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#E9E7E1]" />
        </div>
        <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
          <span className="bg-white px-3 font-semibold text-[#77736D]">Or</span>
        </div>
      </div>

      {googleEnabled ? (
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleLoading}
          className="flex w-full items-center justify-center gap-2.5 rounded-full border border-[#E9E7E1] bg-white py-3 text-xs font-bold uppercase tracking-wider text-[#171717] transition-colors hover:border-[#171717] disabled:opacity-50"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
        </button>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#E9E7E1] bg-[#F7F5F0] px-4 py-3 text-center text-xs text-[#77736D]">
          Google Sign-In activates automatically once{" "}
          <code className="font-mono font-semibold text-[#171717]">AUTH_GOOGLE_ID</code> and{" "}
          <code className="font-mono font-semibold text-[#171717]">AUTH_GOOGLE_SECRET</code> are configured.
        </div>
      )}

      <p className="text-center text-sm text-[#77736D]">
        New to LUXORA?{" "}
        <Link
          href={`/register${
            callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""
          }`}
          className="font-bold text-[#171717] hover:text-[#FF623D]"
        >
          Sign Up — Create an account
        </Link>
      </p>
    </div>
  );
}
