import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/inter/wght-italic.css";
import ServiceWorker from "../components/ServiceWorker";
import Script from "next/script";
import { metadataFor } from "../lib/metadata";
import "./scrollfx.css";
import "./motion.css";
import "./globals.css";

export const metadata: Metadata = {
  ...metadataFor("/"),
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: [{ media: "(prefers-color-scheme: light)", color: "#E6EAED" }] };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("cf-theme");document.documentElement.dataset.theme=t==="dark"?"dark":"light";}catch(e){document.documentElement.dataset.theme="light";}` }} />
        <Script src="/scrollfx.js" strategy="beforeInteractive" />
      </head>
      <body>
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
