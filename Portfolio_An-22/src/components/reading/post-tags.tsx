import Link from "next/link";
import { blogHref } from "@/lib/post-search";

/** Each tag leads to the list filtered by it. */
export function PostTags({ tags, className = "" }: { tags: string[] | null; className?: string }) {
  if (!tags?.length) return null;
  return (
    <ul aria-label="Thẻ" className={`flex flex-wrap gap-x-4 font-mono text-sm ${className}`}>
      {tags.map((tag) => (
        <li key={tag}>
          {/* Above the card's stretched title link. */}
          <Link href={blogHref({ tag })} className="relative z-[1] inline-block py-1 text-sky underline-offset-4 hover:underline">
            #{tag}
          </Link>
        </li>
      ))}
    </ul>
  );
}
