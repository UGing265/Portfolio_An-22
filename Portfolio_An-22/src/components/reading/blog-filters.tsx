import Link from "next/link";
import { kindLabel } from "@/lib/post-content";
import { blogHref, type Filters, type Kind } from "@/lib/post-search";
import { TopicPicker } from "./topic-picker";

const word = "press inline-flex min-h-11 items-center border-b-2 border-transparent hover:text-sky aria-[current]:border-sky aria-[current]:text-sky";

/** Links and a GET form: the whole state is the address, so it works without scripts and combines. */
export function BlogFilters({ filters, topics, children }: { filters: Filters; topics: { slug: string; name: string }[]; children: React.ReactNode }) {
  const kinds: { value?: Kind; name: string }[] = [{ name: "Tất cả" }, ...Object.entries(kindLabel).map(([value, name]) => ({ value: value as Kind, name }))];
  const topic = topics.find(({ slug }) => slug === filters.topic);

  return (
    // Above the list, which the open topics cover.
    <div className="relative z-10 pb-8">
      {/* The heading (children) and the search field share a row on a wide screen. */}
      <div className="flex flex-col gap-4 pb-4 md:flex-row md:items-end md:justify-between md:gap-8">
        {children}
        <form action="/blog" role="search" className="relative w-full max-w-md md:w-64 md:shrink-0">
          {/* key: a followed link changes the address, and the field has to follow. */}
          <input
            key={filters.q ?? ""}
            type="search"
            name="q"
            defaultValue={filters.q}
            maxLength={100}
            aria-label="Tìm trong Blog"
            placeholder="Tìm bài"
            className="min-h-11 w-full rounded border border-fuselage/35 bg-night pr-12 pl-3 placeholder:text-sky focus-visible:outline-offset-0"
          />
          {(["topic", "kind", "tag"] as const).map((name) => filters[name] && <input key={name} type="hidden" name={name} value={filters[name]} />)}
          <button type="submit" aria-label="Tìm" className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center text-sky hover:text-fuselage">
            <svg aria-hidden viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
              <circle cx="10" cy="10" r="6" />
              <path d="M15 15l6 6" />
            </svg>
          </button>
        </form>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 border-b border-fuselage/25">
        <nav aria-label="Loại bài" className="-mb-px">
          <ul className="flex gap-6">
            {kinds.map(({ value, name }) => (
              <li key={name}>
                <Link href={blogHref({ ...filters, kind: value })} scroll={false} aria-current={value === filters.kind ? "true" : undefined} className={word}>
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {filters.tag && (
          <Link href={blogHref({ ...filters, tag: undefined })} scroll={false} aria-label={`Bỏ lọc thẻ ${filters.tag}`} className="press inline-flex min-h-11 items-center gap-2 text-sky hover:text-fuselage">
            #{filters.tag} <span aria-hidden>×</span>
          </Link>
        )}
        <nav aria-label="Chủ đề" className="md:ml-auto">
          <TopicPicker
            current={topic?.name ?? "Mọi chủ đề"}
            options={[
              { href: blogHref({ ...filters, topic: undefined }), name: "Mọi chủ đề", active: !filters.topic },
              ...topics.map(({ slug, name }) => ({ href: blogHref({ ...filters, topic: slug }), name, active: slug === filters.topic })),
            ]}
          />
        </nav>
      </div>
    </div>
  );
}