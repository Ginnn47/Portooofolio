import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import PageTransition from "@/components/navigation/PageTransition";
import "./globals.css";
import { Cinzel, EB_Garamond, IBM_Plex_Mono, Instrument_Serif, Noto_Sans, Space_Grotesk } from "next/font/google";
import { cn, withBasePath } from "@/lib/utils";

const spaceGroteskHeading = Space_Grotesk({ subsets: ["latin"], variable: "--font-heading" });
const notoSans = Noto_Sans({ subsets: ["latin"], variable: "--font-sans" });
const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-classic-serif",
});
const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-expedition",
});
const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

const siteTitle = "Mohammad Afrizal Haykal Kusuma — Portfolio";
const siteDescription =
  "Portfolio of Mohammad Afrizal Haykal Kusuma: data analytics, application development, and practical business systems.";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://ginnn47.github.io";
const ogImage = withBasePath("/images/profile/afrizal-painted-portrait.jpg");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    siteName: "Afrizal Haykal",
    type: "website",
    images: [{ url: ogImage, alt: siteTitle }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: [ogImage],
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0e",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      className={cn(
        "font-sans",
        notoSans.variable,
        spaceGroteskHeading.variable,
        ebGaramond.variable,
        instrumentSerif.variable,
        cinzel.variable,
        ibmPlexMono.variable,
      )}
    >
      <body suppressHydrationWarning>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <PageTransition>{children}</PageTransition>
      </body>
    </html>
  );
}
