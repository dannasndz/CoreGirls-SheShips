"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { button } from "@/components/ds";
import { ErrorArt } from "@/components/error-art";
import { canRetry, errorKind, type ErrorKind } from "@/lib/errors";
import { useI18n } from "@/lib/i18n";

type Failure = ErrorKind | { status: number; error?: string | null };
type ShowError = (failure: Failure, retry?: () => void) => void;

const ErrorDialogContext = createContext<ShowError>(() => {});

/** Abre la ventana de error. retry solo se ofrece si repetir la acción puede servir. */
export const useErrorDialog = () => useContext(ErrorDialogContext);

export function ErrorDialogProvider({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<{ kind: ErrorKind; retry?: () => void } | null>(null);
  const show = useCallback<ShowError>((failure, retry) => {
    setShown({ kind: typeof failure === "string" ? failure : errorKind(failure), retry });
  }, []);
  return (
    <ErrorDialogContext.Provider value={show}>
      {children}
      {shown && <ErrorDialog {...shown} onClose={() => setShown(null)} />}
    </ErrorDialogContext.Provider>
  );
}

function ErrorDialog({ kind, retry, onClose }: { kind: ErrorKind; retry?: () => void; onClose: () => void }) {
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const ref = useRef<HTMLDialogElement>(null);

  // showModal atrapa el foco, cierra con Escape y queda encima de cualquier otra ventana.
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const main = kind === "session"
    ? { label: t("site.nav.login"), run: () => router.push(`/login?next=${encodeURIComponent(pathname + window.location.search)}`) }
    : retry && canRetry(kind) ? { label: t("site.common.retry"), run: retry } : null;

  return (
    <dialog
      ref={ref} role="alertdialog" aria-labelledby="error-title" aria-describedby="error-text"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="rise-in m-auto w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-[20px] bg-white p-0 text-center shadow-xl backdrop:bg-dark-purple/60"
    >
      <div className="bg-dark-purple px-6 py-7"><ErrorArt kind={kind} className="mx-auto h-32 w-full" /></div>
      <div className="p-6 sm:p-8">
        <h2 id="error-title" className="text-2xl font-bold text-dark-purple">{t(`site.error.${kind}.title`)}</h2>
        <p id="error-text" className="mt-2 text-lg text-ink-soft">{t(`site.error.${kind}.text`)}</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse sm:justify-center">
          {main && <button type="button" autoFocus onClick={() => { onClose(); main.run(); }} className={button("primary")}>{main.label}</button>}
          <button type="button" autoFocus={!main} onClick={onClose} className={button(main ? "ghost" : "primary")}>{t(main ? "site.error.close" : "site.error.ok")}</button>
        </div>
      </div>
    </dialog>
  );
}
