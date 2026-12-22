import type { Metadata } from "next";
import { SessionProvider } from "@/components/providers/session-provider";
import { ErrorDialogProvider } from "@/components/error-dialog";
import { SavePendingQuiz } from "@/components/save-pending-quiz";
import { I18nProvider } from "@/lib/i18n";
import { fontClasses } from "./fonts";
import "./globals.css";
import Navbar from "./_components/Navbar";
import MobileTabBar from "./_components/MobileTabBar";
import Footer from "./_components/Footer";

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
      <body className={fontClasses}>
        <I18nProvider>
          <SessionProvider>
            <ErrorDialogProvider>
              <SavePendingQuiz />
              <Navbar />
              {children}
              <Footer />
              <MobileTabBar />
            </ErrorDialogProvider>
          </SessionProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
