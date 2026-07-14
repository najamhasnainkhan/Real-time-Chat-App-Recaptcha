import type { Metadata } from "next";
import "./globals.css";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Chat App Phase 1",
  description: "Basic auth and 1:1 chat skeleton using Next.js and Firebase",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-100">
        {children}
      </body>
    </html>
  );
}
