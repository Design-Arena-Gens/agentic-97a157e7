import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Balada e Vjeshtës",
  description:
    "Një eksperiencë audio-vizuale origjinale për të festuar ardhjen e vjeshtës."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="sq">
      <body>{children}</body>
    </html>
  );
}
