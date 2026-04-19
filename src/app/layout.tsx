import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HeadlineAI - AI-Powered Viral Headline Generator",
  description: "Turn one headline into 10 viral variations. AI-powered headline optimization used by content creators worldwide.",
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
