import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AgroVision AI | Deteksi 102 Hama Tanaman",
  description:
    "Platform computer vision untuk mendeteksi 102 kelas hama tanaman dengan EfficientNet-B0 dan MobileNetV2.",
};

export const viewport: Viewport = {
  themeColor: "#f3f5ee",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-[100dvh] bg-paper font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
