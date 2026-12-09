import type { Metadata } from "next";
import { AppProviders } from "@/components/providers/AppProviders";
import "./globals.css";

const appName = process.env.NEXT_PUBLIC_APP_NAME?.trim() || "LUXORA";

function resolveMetadataBase(): URL {
  const configured =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3002");
  try {
    return new URL(configured);
  } catch {
    return new URL("http://localhost:3002");
  }
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: {
    default: `${appName} — Discover Your Everyday Luxury`,
    template: `%s | ${appName}`,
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
      <body className="min-h-screen overflow-x-hidden bg-[#F7F5F0] text-[#171717] antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
