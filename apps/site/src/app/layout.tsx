import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { ThemeModeScript } from "@/ui/base/theme-mode-script";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/config";

// Themes load no fonts; the theme's font stacks read these variables.
const geistSans = Geist({
  variable: "--font-family",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-family-mono",
  subsets: ["latin"],
});

// The italic accent word in the landing page's headings, as the design sets it.
const instrumentSerif = Instrument_Serif({
  variable: "--font-accent",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
});

export const metadata: Metadata = {
  /* In development, metadata points at the local server, so share images can be checked before they're deployed. */
  metadataBase: new URL(
    process.env.NODE_ENV === "development"
      ? `http://localhost:${process.env.PORT ?? 3000}`
      : SITE_URL,
  ),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  robots: { "max-image-preview": "large" },
  openGraph: { siteName: SITE_NAME, type: "website" },
};

/* No stylesheet here: the site's pages load globals.css from the (site) layout, and the
   preview frames load globals.css (the landing demos) or demo.css (the builder and Themes frames). */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // ThemeModeScript sets data-mode and color-scheme on <html> before React hydrates.
    // Tells Next.js 16 the smooth scrolling is base.css's, so it turns it off and jumps a new page to the top.
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <ThemeModeScript />
      </head>
      {/* Browser extensions (Grammarly, ColorZilla) add attributes to <body> before hydration;
          this covers <body>'s own attributes only, not its children. */}
      <body
        className="flex min-h-full flex-col bg-bg font-sans text-text"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
