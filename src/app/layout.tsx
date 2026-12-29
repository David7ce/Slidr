import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Slidr — social media cards",
  description: "Local-first carousel maker for TikTok, Instagram and LinkedIn. The AI writes the content; fixed templates draw it.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      translate="no"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <head>
        <meta name="google" content="notranslate" />
      </head>
      <body className="h-full notranslate" suppressHydrationWarning>{children}</body>
    </html>
  );
}
