const NO_CHROME = ["/quiz", "/preQuiz", "/login", "/register", "/forgot-password", "/reset-password", "/admin"];

/** Pantallas con su propio marco: sin menú, pie ni barra inferior. */
export function hidesChrome(pathname: string | null) {
  return NO_CHROME.some((p) => pathname === p || (p !== "/quiz" && pathname?.startsWith(`${p}/`)));
}

export function isActive(pathname: string | null, href: string) {
  return pathname === href || Boolean(pathname?.startsWith(`${href}/`));
}
