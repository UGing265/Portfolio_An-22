"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

type Props = { current: string; options: { href: string; name: string; active: boolean }[] };

/** The topics behind one word. A details element, so it opens without scripts; these close it on a click outside and on Escape. */
export function TopicPicker({ current, options }: Props) {
  const box = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const outside = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) box.current?.removeAttribute("open");
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);

  return (
    <details
      ref={box}
      className="group relative"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !box.current?.open) return;
        box.current.open = false;
        box.current.querySelector("summary")?.focus();
      }}
    >
      <summary className="press inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-sky hover:text-fuselage [&::-webkit-details-marker]:hidden">
        <span className="sr-only">Chủ đề: </span>
        {current}
        <svg aria-hidden viewBox="0 0 12 12" className="size-3 fill-none stroke-current stroke-2 transition-transform duration-300 group-open:rotate-180">
          <path d="M2 4l4 4 4-4" />
        </svg>
      </summary>
      <ul className="topic-panel absolute left-0 top-full z-10 min-w-56 rounded bg-fuselage py-2 text-night md:right-0 md:left-auto">
        {options.map(({ href, name, active }) => (
          <li key={href}>
            <Link
              href={href}
              scroll={false}
              aria-current={active ? "true" : undefined}
              onClick={() => box.current?.removeAttribute("open")}
              className="flex min-h-11 items-center px-4 hover:bg-cobalt/12 focus-visible:-outline-offset-2 focus-visible:outline-cobalt aria-[current]:font-semibold aria-[current]:text-cobalt"
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}