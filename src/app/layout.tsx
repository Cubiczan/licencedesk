import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LicenceDesk",
  description: "Agent-to-agent data-licensing market. Quotes over x402, books on Hedera, names on ENS.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>{children}</body>
    </html>
  );
}
