import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Poppins } from "next/font/google";
import NativeAppSetup from "@/components/NativeAppSetup";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-poppins",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "ICE CLUB | Marcianos gourmet artesanos",
  description:
    "Explora el catálogo ICE CLUB de marcianos artesanales hechos en Huacho y coordina tu pedido directamente por WhatsApp.",
  applicationName: "ICE CLUB",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "ICE CLUB",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/assets/icons/icon-192.webp", sizes: "192x192", type: "image/webp" },
      { url: "/assets/icons/icon-512.webp", sizes: "512x512", type: "image/webp" },
    ],
  },
  openGraph: {
    title: "ICE CLUB | Marcianos gourmet artesanos",
    description: "Elige tus sabores ICE CLUB y coordina disponibilidad y entrega por WhatsApp.",
    images: ["/assets/ice-pop-pair.png"],
    locale: "es_PE",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#021B33",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-PE">
      <body className={`${inter.variable} ${poppins.variable} ${cormorant.variable}`}>
        <NativeAppSetup />
        {children}
      </body>
    </html>
  );
}
