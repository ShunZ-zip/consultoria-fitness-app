import type { MetadataRoute } from "next";
import { PUBLIC_PATHS } from "../lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = process.env.SITE_URL ?? "http://localhost:3000";
  return PUBLIC_PATHS.map((path) => ({ url: `${origin}${path}` }));
}
