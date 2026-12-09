import type { Metadata } from "next";
import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "NovaPark",
  description: "Rent private parking spots near Villanova.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        {/* The navbar reads the login cookie, so it loads inside Suspense */}
        <Suspense fallback={<nav>NovaPark</nav>}>
          <Navbar />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
