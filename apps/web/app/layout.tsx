import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Musicboxd — Rate, Review & Discover Music",
    template: "%s | Musicboxd",
  },
  description:
    "Your music diary. Rate albums, write reviews, create lists, and discover what your friends are listening to.",
  keywords: ["music", "album reviews", "ratings", "social", "discover music"],
  authors: [{ name: "Musicboxd" }],
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: "Musicboxd",
    title: "Musicboxd — Rate, Review & Discover Music",
    description:
      "Your music diary. Rate albums, write reviews, create lists, and discover what your friends are listening to.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Musicboxd",
    description: "Your music diary. Rate, review & discover music.",
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#0D1117",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
