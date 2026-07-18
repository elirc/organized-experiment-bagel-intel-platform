import type { Metadata } from "next";
import { AppNav } from "@/components/app-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bagel Intelligence Platform",
  description: "Multi-city bagel discovery, ranking, ingestion, and admin operations tool.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-[radial-gradient(circle_at_top,_#fff8eb_0,_#fff7e2_30%,_#fff_70%)] text-stone-900">
        <AppNav />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">{children}</main>
      </body>
    </html>
  );
}

