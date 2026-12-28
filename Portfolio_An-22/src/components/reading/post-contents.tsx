import type { Heading } from "@/lib/post-outline";

/** Jumps to the body's headings. The browser does them, so they work without scripts. */
export function PostContents({ headings }: { headings: Heading[] }) {
  return (
    <nav aria-label="Mục lục" className="border-t-2 border-sky/60 pt-3 text-[0.95rem] lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto lg:pr-1">
      <p className="font-mono text-sm text-sky">Mục lục</p>
      <ol className="mt-1">
        {headings.map(({ id, text, level }) => (
          <li key={id} className={level === 3 ? "pl-4" : ""}>
            <a href={`#${id}`} className="block break-words py-1.5 leading-snug underline-offset-4 hover:text-sky hover:underline">
              {text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
