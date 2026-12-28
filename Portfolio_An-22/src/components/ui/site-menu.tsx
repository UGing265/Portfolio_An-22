"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";

/** One 24x24 outline drawing per entry of `site.nav`, in its order. */
const icons = [
  "M3 17c4 0 5-10 10-10h6M15 3l4 4-4 4M3 21h18",
  "M4 20C4 11 10 5 20 4M4 20c4-6 9-8 16-8M4 20c6-2 11 1 16-1",
  "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  "M6 3h9l4 4v14H6zM9 9h4M9 13h7M9 17h7",
  "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 9h.01",
];

function Icon({ paths, className }: { paths: string[]; className: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`fill-none stroke-current stroke-2 ${className}`} strokeLinecap="round" strokeLinejoin="round">
      {paths.map((path) => (
        // A length of 1 lets menu.css draw it, whatever its shape.
        <path key={path} d={path} pathLength={1} />
      ))}
    </svg>
  );
}

/** Separate paths, so that menu.css can cross them into an X. */
const lines = ["M4 6h16", "M4 12h16", "M4 18h16"];

const square = "wipe grid size-11 cursor-pointer place-items-center rounded border border-fuselage/30 bg-night text-fuselage hover:text-sky focus-visible:-outline-offset-4";
const small = "draw block py-2 text-sky [--draw-y:0.5rem]";

/** The menu button and the full-screen modal it opens. */
export function SiteMenu() {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => dialog.current?.close();

  // Browser Back with the menu open changes the page under it: the menu goes too.
  useEffect(() => {
    const leave = () => dialog.current?.close();
    window.addEventListener("popstate", leave);
    return () => window.removeEventListener("popstate", leave);
  }, []);

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label={site.menu.open}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => {
          // Keeps the room of the scrollbar while the page is held still; only where there is one.
          const root = document.documentElement;
          if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = "stable";
          dialog.current!.inert = false;
          dialog.current!.showModal();
          setOpen(true);
        }}
        className={`pointer-events-auto ${square}`}
      >
        <Icon paths={lines} className="menu-lines size-6" />
      </button>

      {/* globals.css holds the page still behind it. */}
      <dialog
        ref={dialog}
        id="site-menu"
        aria-label={site.menu.label}
        onClose={() => {
          // The event comes a moment after closing: the menu may be open again by then.
          if (dialog.current!.open) return;
          // Still on screen while it shrinks away: Tab must not reach into it.
          dialog.current!.inert = true;
          setOpen(false);
          document.documentElement.style.scrollbarGutter = "";
          // Safari does not focus a clicked button, so the dialog cannot give the focus back by itself.
          button.current?.focus({ preventScroll: true });
        }}
        className="site-menu pointer-events-auto fixed inset-0 overflow-y-auto m-0 h-dvh max-h-none w-full max-w-none overscroll-contain border-0 bg-night p-0 text-fuselage"
      >
        <div className="flex min-h-full flex-col px-6">
          <div className="mx-auto flex w-full max-w-5xl grow flex-col">
            <div className="flex h-16 shrink-0 items-center justify-end">
              <button type="button" aria-label={site.menu.close} onClick={close} className={square}>
                <Icon paths={lines} className="menu-lines size-6" />
              </button>
            </div>

            <nav aria-label={site.navLabel} className="flex grow flex-col justify-center gap-10 py-6 short:gap-3 short:py-2">
              <ul className="menu-list space-y-2 short:grid short:grid-cols-2 short:space-y-0">
                {site.nav.map(({ href, label }, index) => {
                  // Next's router ignores a jump to a hash on the current page (same hash again, or a query in the
                  // address) and keeps it pending, so the next page does not scroll either. The browser does it right.
                  const jump = path === "/" && href.startsWith("/#");
                  const Anchor = jump ? "a" : Link;
                  const current = path === href.split("#")[0] ? "page" : path.startsWith(`${href}/`) ? "true" : undefined;
                  return (
                    <li key={href} className="menu-entry" style={{ "--i": index } as React.CSSProperties}>
                      <Anchor
                        href={jump ? href.slice(1) : href}
                        aria-current={current}
                        onClick={close}
                        className="menu-link inline-flex items-center gap-4 py-2 font-display text-[clamp(2.5rem,9vw,4.5rem)] font-bold uppercase leading-[1.1] hover:text-sky aria-[current]:text-sky short:text-4xl"
                      >
                        <Icon paths={[icons[index]]} className="size-8 shrink-0 sm:size-10" />
                        <span className="menu-label">{label}</span>
                      </Anchor>
                    </li>
                  );
                })}
              </ul>
              <ul className="menu-minor flex flex-wrap gap-x-8 pt-4">
                <li>
                  <a href={site.contact.href} onClick={close} className={small}>
                    {site.contact.label}
                  </a>
                </li>
                <li>
                  <a href={site.author.github} onClick={close} className={small}>
                    GitHub
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </dialog>
    </>
  );
}
