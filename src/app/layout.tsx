import type { Metadata, Viewport } from "next";
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { HireLink } from "@/components/HireLink";
import { site } from "@/data/site";
import { PreviewFor } from "@/components/PreviewFor";
import "./globals.css";

const sofia = Sofia_Sans({ subsets: ["latin"], variable: "--font-sofia", display: "swap" });
const tall = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], weight: "900", variable: "--font-tall-face", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { title: site.title, description: site.description, type: "website", locale: "en_GB" },
};
export const viewport: Viewport = { themeColor: "#f4772b" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={`${sofia.variable} ${tall.variable} antialiased`}>
      <body className="font-sans">
        <a href="#list" className="btn btn-ink sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10">
          {site.skipLink}
        </a>
        <PreviewFor copy={site.preview} />
        {children}
        <footer className="bg-ink text-white [&_:focus-visible]:outline-white">
          <p className="mx-auto max-w-6xl px-4 py-6 sm:px-8">
            {site.footer.text} <HireLink />
          </p>
        </footer>
      </body>
    </html>
  );
}
