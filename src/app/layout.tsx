import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getLang } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Plappi",
  description: "Language screening for preschools",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
  appleWebApp: { capable: true, title: "Plappi", statusBarStyle: "default" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, themeColor: "#0f766e" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    // suppressHydrationWarning: browser extensions (Grammarly, password managers …) add attributes
    // to <html>/<body> before React loads. Only affects these two elements' own attributes.
    <html lang={lang} suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
