import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://jeetworks.site"),
  title: "Vishwajeet Nande — AI Engineer, Founder & Product Architect",
  description:
    "The digital workspace of Vishwajeet Nande: AI engineering, intelligent products, applied research and founder-led product building.",
  applicationName: "JEETWORKS",
  keywords: [
    "Vishwajeet Nande", "AI Engineer", "Applied AI", "LLM Engineer",
    "Founder", "Product Architect", "Curion AI", "Field Sales AI",
    "Inovexia", "AI Systems", "RAG", "AI Agents"
  ],
  authors: [{ name: "Vishwajeet Nande" }],
  creator: "Vishwajeet Nande",
  publisher: "JEETWORKS",
  openGraph: {
    type: "website",
    url: "https://jeetworks.site",
    siteName: "JEETWORKS",
    title: "Vishwajeet Nande — AI Engineer & Founder",
    description: "Building intelligent products and applied AI systems.",
    images: [{ url: "/images/portrait.jpg", width: 900, height: 1600, alt: "Vishwajeet Nande" }]
  },
  twitter: {
    card: "summary_large_image",
    title: "Vishwajeet Nande — AI Engineer & Founder",
    description: "Building intelligent products and applied AI systems.",
    images: ["/images/portrait.jpg"]
  },
  icons: { icon: "/favicon.ico" },
  robots: { index: true, follow: true }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#08070d"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
