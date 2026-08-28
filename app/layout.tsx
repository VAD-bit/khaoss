import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KHAOSS | Moda urbana en Maracay",
  description: "Streetwear original Bershka. Maracay, Estado Aragua. Envíos nacionales.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
