import type { Metadata } from "next";
import "./globals.css";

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
        <link rel="icon" type="image/png" href="/niharika-favicon.png?v=10" />
        <link rel="shortcut icon" type="image/png" href="/niharika-favicon.png?v=10" />
        <link rel="apple-touch-icon" href="/niharika-favicon.png?v=10" />
        <link rel="preload" as="font" type="font/woff2" crossOrigin="" href="/fonts/rozha-one-latin.woff2" />
      </head>
      <body>{children}</body>
    </html>
  );
}
