import Link from "next/link";
import { kindLabel } from "@/lib/post-content";
import { blogHref, type Filters, type Kind } from "@/lib/post-search";

const chip = "press inline-flex min-h-11 items-center rounded border border-fuselage/35 px-3 hover:border-sky hover:text-sky aria-[current]:border-sky aria-[current]:bg-sky aria-[current]:text-night";

type Option = { value?: string; name: string };

function Group({ label, options, current, href, className = "" }: { label: string; options: Option[]; current?: string; href: (value?: string) => string; className?: string }) {
  return (
    // On a phone one row that scrolls sideways, to the window's edges, so that a cut chip says there is more.
    <nav aria-label={label} className={`min-w-0 max-md:-mx-6 max-md:overflow-x-auto max-md:px-6 max-md:py-1.5 ${className}`}>
      <ul className="flex gap-2 max-md:w-max max-md:pr-6 md:flex-wrap">
        {options.map(({ value, name }) => (
          <li key={name}>
            <Link href={href(value)} scroll={false} aria-current={value === current ? "true" : undefined} className={chip}>
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Links and a GET form: the whole state is the address, so it works without scripts and combines. */
export function BlogFilters({ filters, topics, children }: { filters: Filters; topics: { slug: string; name: string }[]; children: React.ReactNode }) {
  return (
    <div className="relative pb-8">
      {/* The heading (children) and the search field share a row on a wide screen. */}
      <div className="flex flex-col gap-4 pb-4 md:flex-row md:items-end md:justify-between md:gap-8">
        {children}
        <form action="/blog" role="search" className="flex w-full max-w-md gap-2 md:w-80 md:shrink-0">
        {/* key: a followed link changes the address, and the field has to follow. */}
        <input
          key={filters.q ?? ""}
          type="search"
          name="q"
          defaultValue={filters.q}
          maxLength={100}
          aria-label="Tìm trong Blog"
          placeholder="Tìm bài"
          className="min-h-11 min-w-0 grow rounded border border-fuselage/35 bg-night px-3 placeholder:text-sky focus-visible:outline-offset-0"
        />
        {(["topic", "kind", "tag"] as const).map((name) => filters[name] && <input key={name} type="hidden" name={name} value={filters[name]} />)}
        <button type="submit" className="primary-button min-h-11 cursor-pointer rounded px-5 font-semibold">
          Tìm
        </button>
        </form>
      </div>
      <div className="flex flex-col gap-1 md:flex-row md:flex-wrap md:items-center md:gap-x-4 md:gap-y-3">
      <Group
        label="Chủ đề"
        current={filters.topic}
        href={(topic) => blogHref({ ...filters, topic })}
        options={[{ name: "Mọi chủ đề" }, ...topics.map(({ slug, name }) => ({ value: slug, name }))]}
      />
      <Group
        className="md:border-l md:border-fuselage/35 md:pl-4"
        label="Loại bài"
        current={filters.kind}
        href={(kind) => blogHref({ ...filters, kind: kind as Kind | undefined })}
        options={[{ name: "Mọi loại" }, ...Object.entries(kindLabel).map(([value, name]) => ({ value, name }))]}
      />
      {filters.tag && (
        <p className="max-md:py-1.5">
          <Link href={blogHref({ ...filters, tag: undefined })} scroll={false} aria-label={`Bỏ lọc thẻ ${filters.tag}`} aria-current="true" className={`${chip} gap-2`}>
            #{filters.tag} <span aria-hidden>×</span>
          </Link>
        </p>
      )}
      </div>
    </div>
  );
}
