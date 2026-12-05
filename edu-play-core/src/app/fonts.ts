import { Baloo_2, JetBrains_Mono, Nunito } from "next/font/google";

/** Display / headings. Rounded, friendly; Romanian diacritics live in latin-ext. */
export const baloo = Baloo_2({
  variable: "--font-baloo",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  display: "swap",
});

/** Body / UI text. */
export const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "600", "700", "800"],
  display: "swap",
});

export const mono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "700"],
  display: "swap",
});
