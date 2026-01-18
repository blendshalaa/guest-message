import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Link from "next/link";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/toaster";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "AI-Powered Airbnb Guest Messaging Assistant",
  description: "Automate your Airbnb guest communications with AI",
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
        <Providers>
          <header className="border-b">
            <div className="container mx-auto px-4 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <Link href="/" className="text-xl font-bold text-primary">
                Guest Message Assistant
              </Link>
              <nav className="flex flex-wrap gap-4">
                <Link href="/dashboard" className="text-sm hover:text-primary transition-colors">
                  Dashboard
                </Link>
                <Link href="/onboarding" className="text-sm hover:text-primary transition-colors">
                  Onboarding
                </Link>
              </nav>
            </div>
          </header>
          <main>{children}</main>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
