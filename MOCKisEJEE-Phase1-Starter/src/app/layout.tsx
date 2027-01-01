import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MOCKisEJEE | JEE 2027 Preparation",
  description: "Free JEE Main and Advanced mock tests, PYQs and performance insights."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
