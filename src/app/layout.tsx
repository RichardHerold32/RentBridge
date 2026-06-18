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
  title: "RentBridge – Where Owners and Tenants Connect",
  description: "Manage rental properties, track tenants, and stay on top of rent – all in one place.",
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
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {children}
    </div>
  </body>


    </html>
  );
}
