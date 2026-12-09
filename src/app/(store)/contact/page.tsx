"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { contactSchema, type ContactFormInput } from "@/lib/validations/contact";

export default function ContactPage() {
  const { showToast } = useToast();
  const [submittedInfo, setSubmittedInfo] = useState<{
    topic: string;
    email: string;
  } | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      topic: "Order Concierge",
      message: "",
    },
  });

  const onSubmit = async (data: ContactFormInput) => {
    setServerError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setServerError(json.error || "Could not submit your message.");
        showToast(json.error || "Submission failed.", "error");
        return;
      }

      setSubmittedInfo({ topic: data.topic, email: data.email });
      reset({ name: "", email: "", topic: "Order Concierge", message: "" });
      showToast("Message saved! Our concierge team will respond soon.", "success");
    } catch {
      setServerError("Network error while sending your message. Please try again.");
      showToast("Network error while sending message.", "error");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
      <div className="max-w-2xl border-b border-[#E9E7E1] pb-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF623D]">
          Client Concierge
        </p>
        <h1 className="mt-1.5 text-4xl font-extrabold tracking-tight text-[#171717] sm:text-5xl">
          Contact LUXORA
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#77736D]">
          Questions on sizing, materials, bespoke gifting, or an active shipment? Send us a message directly below.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          {[
            {
              icon: MapPin,
              title: "Flagship Studio (Demo)",
              detail: "18 Rope Walk Lane, Kala Ghoda, Fort, Mumbai 400001",
            },
            {
              icon: Mail,
              title: "Concierge Email (Demo)",
              detail: "concierge@luxora.studio",
            },
            {
              icon: Phone,
              title: "Client Desk (Demo)",
              detail: "+91 22 4890 2210",
            },
            {
              icon: Clock,
              title: "Studio Hours",
              detail: "Monday – Saturday, 10:00 AM to 7:00 PM IST",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-4 rounded-2xl border border-[#E9E7E1] bg-white p-5"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F7F5F0] text-[#FF623D]">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#171717]">{item.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#77736D]">{item.detail}</p>
                </div>
              </div>
            );
          })}
          <p className="px-1 text-[11px] text-[#77736D]">
            Note: Studio address and phone details above are configurable demo placeholders. Messages submitted via the form are saved directly to MongoDB.
          </p>
        </div>

        <div className="rounded-3xl border border-[#E9E7E1] bg-white p-6 sm:p-8 lg:col-span-7">
          {submittedInfo ? (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center space-y-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FF623D]/15 text-[#FF623D]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-extrabold text-[#171717]">
                Message Saved Successfully
              </h2>
              <p className="max-w-sm text-sm text-[#77736D]">
                Our concierge team has received your inquiry under{" "}
                <strong className="text-[#171717]">{submittedInfo.topic}</strong> and will reply to{" "}
                <strong className="text-[#171717]">{submittedInfo.email}</strong>.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedInfo(null)}
                className="mt-2 rounded-full border border-[#E9E7E1] px-5 py-2 text-xs font-bold text-[#171717] hover:border-[#171717]"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <h2 className="text-lg font-extrabold text-[#171717]">Send a Message</h2>

              {serverError && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-[#FF623D]/40 bg-[#FF623D]/10 px-4 py-3 text-sm text-[#171717]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF623D]" />
                  <span>{serverError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
                    Your Name
                  </label>
                  <input
                    type="text"
                    {...register("name")}
                    placeholder="Ananya Mehta"
                    className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-3 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs font-medium text-[#FF623D]">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    {...register("email")}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-3 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs font-medium text-[#FF623D]">
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
                  Topic
                </label>
                <select
                  {...register("topic")}
                  className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-3 text-sm font-semibold text-[#171717] focus:border-[#171717] focus:outline-none"
                >
                  <option value="Order Concierge">Order Concierge</option>
                  <option value="Returns & Exchanges">Returns &amp; Exchanges</option>
                  <option value="Product Care & Sizing">Product Care &amp; Sizing</option>
                  <option value="Press & Collaborations">Press &amp; Collaborations</option>
                </select>
                {errors.topic && (
                  <p className="mt-1 text-xs font-medium text-[#FF623D]">
                    {errors.topic.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
                  Message
                </label>
                <textarea
                  rows={4}
                  {...register("message")}
                  placeholder="How can our studio assist you?"
                  className="w-full rounded-xl border border-[#E9E7E1] bg-[#F7F5F0] px-4 py-3 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1 text-xs font-medium text-[#FF623D]">
                    {errors.message.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-full bg-[#171717] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#FF623D] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {isSubmitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
