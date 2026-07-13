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
  title: "Niharika Aggarwal | Portfolio",
  description:
    "Portfolio of Niharika Aggarwal, AI engineer and full-stack builder.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="icon"
          type="image/png"
          href="/niharika-favicon.png?v=10"
        />
        <link
          rel="shortcut icon"
          type="image/png"
          href="/niharika-favicon.png?v=10"
        />
        <link
          rel="apple-touch-icon"
          href="/niharika-favicon.png?v=10"
        />
      </head>

      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}