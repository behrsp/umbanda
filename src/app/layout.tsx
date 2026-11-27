import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PwaRegister } from "@/components/PwaManager";

export const metadata: Metadata = {
  applicationName: "Pontos de Umbanda",
  title: "Pontos de Umbanda | Acervo de Orixás e Guias",
  description:
    "Cadastre, busque e leia pontos cantados de Umbanda separados por categorias de Orixás e Guias.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Pontos Umbanda",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#09090b",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="min-h-screen bg-[#09090b] text-zinc-100 selection:bg-red-600 selection:text-white">
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
