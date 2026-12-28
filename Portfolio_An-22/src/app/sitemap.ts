import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { getPostList } from "@/lib/posts";
import { UNAVAILABLE } from "@/lib/read";

// The posts change without a new build.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const result = await getPostList();
  // Without the database the list is still right about every other page.
  const posts = result && result !== UNAVAILABLE ? result.posts : [];
  const pages = ["", "/tuyen-bay", "/projects", ...projects.map(({ slug }) => `/projects/${slug}`), "/blog", "/gallery", "/credits"];
  return [
    ...pages.map((path) => ({ url: `${site.url}${path}` })),
    ...posts.map((post) => ({ url: `${site.url}/blog/${post.slug}`, lastModified: post.updated_at })),
  ];
}
