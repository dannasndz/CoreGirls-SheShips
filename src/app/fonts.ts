import localFont from "next/font/local";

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

export const fontClasses = `${bricolage.variable} ${baloo2.variable} antialiased`;
