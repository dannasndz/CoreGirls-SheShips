import type { Metadata } from "next";
import localFont from "next/font/local";
import { SessionProvider } from "@/components/providers/session-provider";
import { SavePendingQuiz } from "@/components/save-pending-quiz";
import { I18nProvider } from "@/lib/i18n";
import "./globals.css";
import Navbar from "./_components/Navbar";
import MobileTabBar from "./_components/MobileTabBar";
import Footer from "./_components/Footer";

// Fuentes de Google Fonts (licencia OFL) guardadas en el repo.
const bricolage = localFont({
  src: "./fonts/bricolage-grotesque-700-latin.woff2",
  variable: "--font-bricolage",
  weight: "700",
});

const baloo2 = localFont({
  src: "./fonts/baloo-2-latin.woff2",
  variable: "--font-baloo",
  weight: "400 800",
});

export const metadata: Metadata = {
  title: "+Mujeres STEM UABC",
  description:
    "Comunidad de alumnas, académicas y egresadas en STEM de la Universidad Autónoma de Baja California.",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${bricolage.variable} ${baloo2.variable} antialiased`}
      >
        <I18nProvider>
          <SessionProvider>
            <SavePendingQuiz />
            <Navbar />
            {children}
            <Footer />
            <MobileTabBar />
          </SessionProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
