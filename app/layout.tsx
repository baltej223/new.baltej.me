import type { Metadata, Viewport } from "next";
import { Archivo, Fragment_Mono } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const mono = Fragment_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Baltej Singh",
  description:
    "Computer science undergraduate at Thapar Institute. Distributed key-value store in Go, HTTP/1.1 server in C, Rust bindings to OpenCL, and a live Game of Life.",
};

export const viewport: Viewport = {
  themeColor: "#e4e4df",
};

// Dev-only palette switch for prototyping (?palette=dye|graphite|night). Removed before shipping.
const paletteScript = `try{var p=new URLSearchParams(location.search).get("palette");if(p)document.documentElement.dataset.palette=p}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: paletteScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
