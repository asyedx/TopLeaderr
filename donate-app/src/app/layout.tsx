import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "@/styles/globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Toaster } from "@/components/ui/toaster";
import { shouldPolyfill } from "@formatjs/intl-numberformat/should-polyfill";
import { Providers } from "./providers";
import { cn } from "@/lib/utils";

async function polyfill(locale: string) {
  const unsupportedLocale = shouldPolyfill(locale);
  // This locale is supported
  if (!unsupportedLocale) {
    return;
  }
  // Load the polyfill 1st BEFORE loading data
  await import("@formatjs/intl-numberformat/polyfill-force");
  await import(`@formatjs/intl-numberformat/locale-data/${unsupportedLocale}`);
}
const fontOutfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "Donate App",
  description: "Donate to your favorite creators",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={fontOutfit.variable} suppressHydrationWarning>
      <head />
      <body
        className={cn(
          fontOutfit.className,
          "font-sans flex flex-col grow min-h-screen min-w-max justify-between"
        )}
      >
        <Providers>
          <Header />
          {children}
          <Toaster />
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
