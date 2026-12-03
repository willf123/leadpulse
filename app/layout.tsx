import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LeadPulse — Find & Enrich Verified B2B Leads",
  description:
    "Get verified business emails, qualified leads, LinkedIn enrichment, and bulk CSV verification at scale.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f2f4f0] text-[#141518] antialiased">
        {children}
      </body>
    </html>
  );
}
