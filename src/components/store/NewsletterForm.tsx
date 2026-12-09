"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

export function NewsletterForm() {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
    showToast("Welcome to the LUXORA Journal & Private Releases.", "success");
  };

  if (subscribed) {
    return (
      <div className="inline-flex items-center gap-2.5 rounded-full border border-[#FF623D]/40 bg-[#FF623D]/10 px-6 py-3.5 text-sm font-semibold text-[#171717]">
        <CheckCircle2 className="h-5 w-5 text-[#FF623D]" />
        You&apos;re on the private release list. Expect early access soon.
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-md flex-col gap-3 sm:flex-row"
    >
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email address"
        className="flex-1 rounded-full border border-[#E9E7E1] bg-white px-5 py-3.5 text-sm text-[#171717] placeholder:text-[#77736D] focus:border-[#171717] focus:outline-none"
      />
      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#171717] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#FF623D] shrink-0"
      >
        Subscribe
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
