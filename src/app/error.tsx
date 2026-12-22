"use client";

import { useEffect } from "react";
import { LoadError } from "@/components/load-error";

/** Falla inesperada dentro de una página; el menú y el pie siguen funcionando. */
export default function PageError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return <LoadError page onRetry={reset} />;
}
