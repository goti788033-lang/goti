import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "goti · Ride sharing in Saudi Arabia",
  description:
    "Share rides across Saudi Arabia with goti.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
