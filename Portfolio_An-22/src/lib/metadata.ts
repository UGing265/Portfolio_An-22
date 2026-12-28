import type { Metadata } from "next";
import { site } from "@/content/site";

type PageMetadata = {
  /** Without the site name; leave out for the front page. */
  title?: string;
  description: string;
  path: string;
  image?: { url: string; width: number; height: number; alt: string };
  article?: { publishedTime?: string; modifiedTime?: string };
};

/** All the tags of one public page. A page's openGraph replaces the parent's whole, so each one is complete. */
export function pageMetadata({ title, description, path, image = site.shareImage, article }: PageMetadata): Metadata {
  const full = title ? `${title} - ${site.name}` : site.title;
  return {
    title: title ?? { absolute: site.title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: full,
      description,
      url: path,
      siteName: site.name,
      locale: "vi_VN",
      images: [image],
      ...(article ? { type: "article", ...article } : { type: "website" }),
    },
    twitter: { card: "summary_large_image", title: full, description, images: [image] },
  };
}
