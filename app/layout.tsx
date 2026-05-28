import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://your-domain.vercel.app'),

  title: 'Vishwajeet Nande | AI Founder & Systems Architect',

  description:
    'Futuristic AI portfolio showcasing intelligent systems, immersive interfaces, AI ecosystems, and next-generation digital experiences built by Vishwajeet Nande.',

  keywords: [
    'Vishwajeet Nande',
    'AI Engineer',
    'AI Founder',
    'Systems Architect',
    'Artificial Intelligence',
    'Futuristic Portfolio',
    'Next.js Portfolio',
    'AETHER AI',
    'Inovexia Technologies',
    'Machine Learning',
    'Full Stack Developer',
  ],

  authors: [
    {
      name: 'Vishwajeet Nande',
    },
  ],

  creator: 'Vishwajeet Nande',
  publisher: 'Inovexia Technologies',

  openGraph: {
    title: 'Vishwajeet Nande | AI Founder & Systems Architect',

    description:
      'Exploring intelligent systems, immersive interfaces, and futuristic AI-powered experiences.',

    url: 'https://your-domain.vercel.app',

    siteName: 'Vishwajeet Nande Portfolio',

    images: [
      {
        url: '/images/sidepose.jpg',
        width: 1200,
        height: 630,
        alt: 'Vishwajeet Nande Portfolio',
      },
    ],

    locale: 'en_US',
    type: 'website',
  },

  twitter: {
    card: 'summary_large_image',
    title: 'Vishwajeet Nande | AI Founder & Systems Architect',

    description:
      'Futuristic AI portfolio showcasing intelligent systems and immersive digital experiences.',

    images: ['/images/sidepose.jpg'],
  },

  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
