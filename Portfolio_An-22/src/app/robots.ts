import type { MetadataRoute } from "next";
import { site } from "@/content/site";

// Nothing is disallowed: a crawler must be able to read the noindex of /login and /xem-canh.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${site.url}/sitemap.xml` };
}
