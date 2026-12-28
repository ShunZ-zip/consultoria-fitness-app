import type { MetadataRoute } from "next";
import { PRIVATE_PREFIXES } from "../lib/seo";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: PRIVATE_PREFIXES }, sitemap: `${process.env.SITE_URL ?? "http://localhost:3000"}/sitemap.xml` };
}
