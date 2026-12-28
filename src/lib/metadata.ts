import type { Metadata } from "next";
import { OG_IMAGE, SITE_NAME, pageSeo } from "./seo";

export function metadataFor(path: string): Metadata {
  const { title, description, index } = pageSeo(path);
  return {
    title,
    description,
    robots: { index, follow: index },
    openGraph: { title, description, siteName: SITE_NAME, locale: "pt_BR", type: "website", images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "FisIQ" }] },
    twitter: { card: "summary_large_image" },
  };
}
