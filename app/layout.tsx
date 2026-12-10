import type { Metadata } from "next";
import { Overpass, Overpass_Mono } from "next/font/google";
import { Suspense } from "react";
import Navbar, { NavbarShell } from "@/components/layout/Navbar";
import "./globals.css";

// Overpass is based on the font used on US highway signs
const overpass = Overpass({ subsets: ["latin"], variable: "--font-overpass" });
const overpassMono = Overpass_Mono({ subsets: ["latin"], variable: "--font-overpass-mono" });

export const metadata: Metadata = {
  title: "NovaPark",
  description: "Rent private parking spots near Villanova.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${overpass.variable} ${overpassMono.variable}`}>
      <body className="min-h-screen font-sans antialiased">
        {/* The navbar reads the login cookie, so it loads inside Suspense */}
        <Suspense fallback={<NavbarShell />}>
          <Navbar />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
