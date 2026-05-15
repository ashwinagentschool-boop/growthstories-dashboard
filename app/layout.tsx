import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Growth Stories — Channel Partner Lead Sheet",
  description: "Hyderabad real-estate leads from Reddit",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
