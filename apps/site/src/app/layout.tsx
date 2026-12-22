import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeScript } from "@/ui/base/theme-script";
import { Providers } from "./providers";
import "./globals.css";

// Themes load no fonts; the theme's font stacks read these variables.
const geistSans = Geist({
  variable: "--font-family",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-family-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Adire UI",
  description:
    "Accessible React components for Tailwind CSS v4 that install as source you own.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // ThemeScript sets data-mode and color-scheme on <html> before React hydrates.
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-full flex-col bg-bg font-sans text-text">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
