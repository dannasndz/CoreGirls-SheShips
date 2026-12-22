"use client";

import { button } from "@/components/ds";
import { ErrorArt } from "@/components/error-art";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Una sección o una página completa que no se pudo mostrar. */
export function LoadError({ onRetry, page = false }: { onRetry: () => void; page?: boolean }) {
  const { t } = useI18n();
  // Solo se muestra después de una petición fallida, siempre en el navegador.
  const offline = typeof navigator !== "undefined" && !navigator.onLine;
  const Title = page ? "h1" : "h2";
  const body = (
    <>
      <ErrorArt kind={offline ? "offline" : "server"} className={cn("w-full", page ? "max-w-[460px]" : "h-28")} />
      <Title className={cn("font-bold text-cream", page ? "mt-8 text-3xl sm:text-4xl" : "mt-4 text-2xl")}>{t(offline ? "site.error.offline.title" : "site.error.page.title")}</Title>
      <p className={cn("max-w-xl text-lg text-lilac", page ? "mt-4" : "mt-2")}>{t(offline ? "site.error.page.offline" : "site.error.page.text")}</p>
      <div className={cn("flex w-full max-w-sm flex-col justify-center gap-3 sm:max-w-none sm:flex-row", page ? "mt-8" : "mt-6")}>
        <button type="button" onClick={onRetry} className={button("highlight")}>{t("site.common.retry")}</button>
        {/* Recarga completa a propósito: si la página se rompió, empieza de cero. */}
        {page && <button type="button" onClick={() => window.location.assign("/home")} className={button("onDark")}>{t("site.notFound.home")}</button>}
      </div>
    </>
  );
  return page
    ? <main role="alert" className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center bg-dark-purple px-5 py-16 text-center">{body}</main>
    : <div role="alert" className="flex flex-col items-center rounded-[20px] bg-dark-purple px-6 py-10 text-center">{body}</div>;
}
