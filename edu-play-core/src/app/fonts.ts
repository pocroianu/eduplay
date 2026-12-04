import { Fraunces, JetBrains_Mono, Lexend } from "next/font/google";

export const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

/**
 * Display face for headlines and marketing moments. Lexend stays the UI sans;
 * Fraunces carries the editorial voice (variable optical size, so big headings
 * get the display cut and smaller ones stay readable).
 */
export const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const mono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "700"],
  display: "swap",
});
