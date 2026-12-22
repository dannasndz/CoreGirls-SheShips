"use client";

import { LoadError } from "@/components/load-error";
import { I18nProvider } from "@/lib/i18n";
import { fontClasses } from "./fonts";
import "./globals.css";

/** Último recurso: reemplaza a layout.tsx cuando falla el marco completo del sitio. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="es">
      <body className={`${fontClasses} bg-dark-purple`}>
        <I18nProvider><LoadError page onRetry={reset} /></I18nProvider>
      </body>
    </html>
  );
}
