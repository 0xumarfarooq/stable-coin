import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Stablecoin Demo",
  description: "Sepolia stablecoin demo with offchain reserves",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
