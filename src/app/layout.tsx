import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PROJECT C: Chronicle Masters — Rust 42514 Server & Native Runtime",
  description:
    "Chronicle Masters (Server 42514 Rust + Native Client Runtime). 6-tier Tamer Talents, built-in Opus Voice Chat, Auto Farm, 253 localized maps, and 5-tier raid progression.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body className="bg-[#000000] text-white font-sans antialiased selection:bg-white selection:text-black overflow-x-clip">
        {children}
      </body>
    </html>
  );
}
