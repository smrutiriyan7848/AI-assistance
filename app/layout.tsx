import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://zeevan.techwebster.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "zeevaan AI Doctor | AI-Guided Symptom Triage & Prescription",
    template: "%s | zeevaan AI Doctor",
  },
  description:
    "zeevaan AI Doctor - AI-guided symptom triage and prescription demo. Describe symptoms, get triage and prescription suggestions. Built by TechWebster.",
  keywords: [
    "zeevaan AI Doctor",
    "AI doctor",
    "symptom triage",
    "prescription",
    "health tech",
    "software development",
    "web development",
    "mobile app development",
    "MERN stack",
    "React",
    "Next.js",
    "full-stack development",
    "custom software",
    "digital transformation",
  ],
  authors: [{ name: "TechWebster", url: "https://www.techwebster.com" }],
  creator: "TechWebster",
  publisher: "TechWebster",
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
  alternates: { canonical: siteUrl },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "zeevaan AI Doctor",
    title: "zeevaan AI Doctor | AI-Guided Symptom Triage & Prescription",
    description:
      "AI-guided symptom triage and prescription demo. Describe symptoms, get triage and prescription suggestions.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "zeevaan AI Doctor | AI-Guided Symptom Triage & Prescription",
    description:
      "AI-guided symptom triage and prescription demo. Describe symptoms, get triage and prescription suggestions.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "zeevaan AI Doctor preview",
      },
    ],
  },
  icons: {
    icon: [
      { url: "https://www.techwebster.com/favicon.ico", type: "image/x-icon" },
      { url: "https://www.techwebster.com/icon.svg", type: "image/svg+xml" },
    ],
    apple: "https://www.techwebster.com/icon.svg",
  },
  manifest: "/manifest.json",
  other: {
    "theme-color": "#FF7F00",
    "msapplication-TileColor": "#FF7F00",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "apple-mobile-web-app-title": "zeevaan AI Doctor",
    "application-name": "zeevaan AI Doctor",
    "format-detection": "telephone=yes",
    "mobile-web-app-capable": "yes",
    language: "English",
    "revisit-after": "7 days",
    rating: "general",
    "geo.region": "IN-OR",
    "geo.placename": "Bhubaneswar, Odisha",
    "DC.title": "zeevaan AI Doctor | AI-Guided Symptom Triage & Prescription",
    "DC.creator": "TechWebster",
    "DC.subject":
      "AI Doctor, Symptom Triage, Software Development, Web Development",
    "DC.description":
      "AI-guided symptom triage and prescription demo. Custom websites, mobile apps & software.",
    "DC.publisher": "TechWebster",
    "DC.type": "Service",
    "DC.format": "text/html",
    "DC.language": "en",
    "DC.coverage": "Worldwide",
    "DC.rights": "Copyright 2025 TechWebster. All rights reserved.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
