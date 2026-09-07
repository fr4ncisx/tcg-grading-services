import type { Metadata } from "next";
import { Outfit, Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ClientProviders } from "@/components/layout/client-providers";
import { SITE_URL } from "@/lib/data/site-config";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-heading-family",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans-family",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono-family",
  display: "swap",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Royal Mint Certification | Servicio Oficial de Autenticación y Graduación de Cartas",
    template: "%s | Royal Mint Certification",
  },
  description:
    "Autenticación técnica oficial, 5 subgrados analíticos, certificación de errores de manufactura y encapsulado de grado numismático en Graded Cases de alta pureza.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "Royal Mint Certification",
    title:
      "Royal Mint Certification | Servicio Oficial de Autenticación y Graduación",
    description:
      "Autenticación técnica oficial, 5 subgrados analíticos, certificación de errores de manufactura y encapsulado de grado numismático en Graded Cases de alta pureza.",
    url: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es-AR"
      data-scroll-behavior="smooth"
      className={`${outfit.variable} ${inter.variable} ${geistMono.variable} scroll-smooth antialiased bg-background text-foreground dark`}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased overflow-x-hidden">
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
