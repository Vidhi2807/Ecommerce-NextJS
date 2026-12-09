"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowRight, Lock, Mail, User } from "lucide-react";
import { loginWithCredentialsAction, registerUserAction } from "@/actions/auth.actions";
import { useToast } from "@/components/ui/Toast";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const { showToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterInput) => {
    setServerError(null);
    const res = await registerUserAction(data);
    if (!res.success) {
      setServerError(res.error || "Unable to create account.");
      return;
    }

    const signInRes = await loginWithCredentialsAction({
      email: data.email,
      password: data.password,
    });

    if (signInRes.success) {
      showToast(`Welcome to LUXORA, ${data.name}!`, "success");
      router.push(callbackUrl);
      router.refresh();
    } else {
      showToast("Account created. Please sign in.", "success");
      router.push("/login");
    }
  };

  return (
    <div className="rounded-[28px] border border-[#E9E7E1] bg-white p-8 sm:p-10 space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Private Membership
        </p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#171717]">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-[#77736D]">
          Join LUXORA for curated launches and effortless COD checkout.
        </p>
      </div>

      {serverError && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#FF623D]/40 bg-[#FF623D]/10 px-4 py-3 text-sm text-[#171717]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF623D]" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Full Name
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
            <input
              type="text"
              autoComplete="name"
              {...register("name")}
              placeholder="Ananya Mehta"
              className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] py-3 pl-11 pr-4 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
            />
          </div>
          {errors.name && (
            <p className="mt-1 text-xs font-medium text-[#FF623D]">{errors.name.message}</p>
          )}
        </div>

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
              placeholder="you@example.com"
              className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] py-3 pl-11 pr-4 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-xs font-medium text-[#FF623D]">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
            <input
              type="password"
              autoComplete="new-password"
              {...register("password")}
              placeholder="Minimum 8 characters"
              className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] py-3 pl-11 pr-4 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
            />
          </div>
          {errors.password && (
            <p className="mt-1 text-xs font-medium text-[#FF623D]">
              {errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
            Confirm Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
            <input
              type="password"
              autoComplete="new-password"
              {...register("confirmPassword")}
              placeholder="Repeat password"
              className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] py-3 pl-11 pr-4 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
            />
          </div>
          {errors.confirmPassword && (
            <p className="mt-1 text-xs font-medium text-[#FF623D]">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#171717] py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#FF623D] disabled:opacity-50"
        >
          {isSubmitting ? "Creating Account..." : "Create Account"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <p className="text-center text-sm text-[#77736D]">
        Already have an account?{" "}
        <Link
          href={`/login${
            callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""
          }`}
          className="font-bold text-[#171717] hover:text-[#FF623D]"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
