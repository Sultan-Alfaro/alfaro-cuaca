import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Atmospheric Curator | Surabaya",
  description: "Precision Weather Editorial Dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Kode ini yang akan mengubah teks menjadi ikon */}
        <link 
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" 
          rel="stylesheet" 
        />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}