import type { Metadata, Viewport } from "next";
import { Albert_Sans, Fraunces, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const albertSans = Albert_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#07080A",
};

export const metadata: Metadata = {
  title: "Raíces Vivas by Kim · Botánica viva en Cali",
  description:
    "De raíz dormida a piel en flor. Jabonería saponificada en frío con semillas de maracuyá y velas vegetales en cera de soya hechas a mano en San Fernando, Cali.",
  openGraph: {
    title: "Raíces Vivas by Kim · Botánica viva en Cali",
    description:
      "Jabonería saponificada en frío con semillas de maracuyá y velas vegetales hechas en pequeños lotes en San Fernando, Cali.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className={cn(
        albertSans.variable,
        fraunces.variable,
        ibmPlexMono.variable,
        "dark"
      )}
    >
      <body className="min-h-screen bg-[#07080A] font-sans text-[#EAEDDD] antialiased selection:bg-[#9AB07B]/30 selection:text-[#F8F7F0]">
        {children}
      </body>
    </html>
  );
}
