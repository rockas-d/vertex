import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/components/auth";
import { Footer } from "@/components/layout";
import { SmoothScrollProvider } from "@/lib/providers/smooth-scroll";
import { LogoColorProvider } from "@/lib/providers/logo-color";
import "lenis/dist/lenis.css";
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
  metadataBase: new URL("https://vertex.app"),
  title: "Vertex — Mathematics, Visualized",
  description:
    "A WebGL-powered sandbox for exploring mathematics visually — from matrix transformations and Fourier decomposition to parametric surfaces and strange attractors.",
  keywords: [
    "mathematics",
    "visualization",
    "WebGL",
    "Three.js",
    "linear algebra",
    "calculus",
    "3D",
    "interactive",
    "education",
  ],
  openGraph: {
    title: "Vertex — Mathematics, Visualized",
    description:
      "A WebGL-powered sandbox for exploring mathematics visually — from matrix transformations and Fourier decomposition to parametric surfaces and strange attractors.",
    url: "https://vertex.app",
    siteName: "Vertex",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vertex — Mathematics, Visualized",
    description:
      "A WebGL-powered sandbox for exploring mathematics visually — from matrix transformations and Fourier decomposition to parametric surfaces and strange attractors.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          <LogoColorProvider>
            <SmoothScrollProvider>
              {children}
              <Footer />
            </SmoothScrollProvider>
          </LogoColorProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
