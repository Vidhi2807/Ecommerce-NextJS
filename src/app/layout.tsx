import type { Metadata } from "next";
import { AppProviders } from "@/components/providers/AppProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "LUXORA — Discover Your Everyday Luxury",
    template: "%s | LUXORA",
  },
  description:
    "Discover Your Everyday Luxury. Curated fashion, precision electronics, fine accessories, home objects, beauty rituals, and modern lifestyle essentials.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F7F5F0] text-[#171717] antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
