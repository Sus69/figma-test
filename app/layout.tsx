import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  Cormorant_Garamond,
  IBM_Plex_Mono,
  Inter,
  My_Soul,
  UnifrakturCook,
} from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const unifraktur = UnifrakturCook({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-unifraktur",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-plex",
  display: "swap",
});

const mySoul = My_Soul({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-mysoul",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Manaal Maple — Expressive digital experiences",
  description:
    "Portfolio of Manaal Maple: expressive digital experiences that stand apart and work beautifully. Design, development and creative direction.",
  openGraph: {
    title: "Manaal Maple — Expressive digital experiences",
    description:
      "Expressive digital experiences that stand apart and work beautifully.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={[
        'js',
        inter.variable,
        cormorant.variable,
        unifraktur.variable,
        plexMono.variable,
        mySoul.variable,
      ].join(" ")}
    >
      <body>{children}</body>
    </html>
  );
}
