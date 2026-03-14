import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "File Viewer",
  description: "Upload and view your files",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-neutral-950 text-neutral-100">
        {children}
      </body>
    </html>
  );
}
