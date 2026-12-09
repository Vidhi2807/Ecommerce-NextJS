"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

export default function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
    showToast("Password reset link dispatched (Demo Preview).", "success");
  };

  return (
    <div className="rounded-[28px] border border-[#E9E7E1] bg-white p-8 sm:p-10 space-y-6">
      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#77736D] hover:text-[#171717]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
      </Link>

      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Account Recovery
        </p>
        <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#171717]">
          Reset your password
        </h1>
        <p className="mt-1 text-sm text-[#77736D]">
          Enter your email and we&apos;ll send instructions to restore access.
        </p>
      </div>

      {sent ? (
        <div className="rounded-2xl border border-[#E9E7E1] bg-[#F7F5F0] p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#171717]">
            <CheckCircle2 className="h-5 w-5 text-[#FF623D]" />
            Reset instructions sent
          </div>
          <p className="text-xs leading-relaxed text-[#77736D]">
            If an account exists for <strong className="text-[#171717]">{email}</strong>, a recovery link has been dispatched.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#77736D]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-full border border-[#E9E7E1] bg-[#F7F5F0] py-3 pl-11 pr-4 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-full bg-[#171717] py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#FF623D]"
          >
            Send Reset Link
          </button>
        </form>
      )}
    </div>
  );
}
