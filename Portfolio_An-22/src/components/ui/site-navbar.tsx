"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { site } from "@/content/site";
import { SiteMenu } from "./site-menu";

export function SiteNavbar() {
  const path = usePathname();
  const home = path === "/";

  // A jump to a #hash by the browser leaves a history entry without the router's state, and "back" to it
  // would then keep the other page on screen. Copy the state over, for every such link.
  useEffect(() => {
    const keepState = (event: MouseEvent) => {
      if (!(event.target as Element).closest('a[href^="#"]')) return;
      const { state } = window.history;
      // After the jump, which the browser does as the click's default action.
      setTimeout(() => window.history.replaceState(state, ""));
    };
    document.addEventListener("click", keepState);
    return () => document.removeEventListener("click", keepState);
  }, []);

  // The scene explorer fills the window and has its own bar.
  if (path === "/xem-canh") return null;

  return (
    // On the landing only the two things themselves are there, each on its own night patch, and the scene takes
    // the pointer between them. Elsewhere a strip of the page's own colour keeps scrolled text out from under them.
    // Hidden while the loading cover is up, so that Tab cannot open the menu over it.
    <header
      className={`fixed inset-x-0 top-0 z-10 h-16 px-6 [html[data-loading='']_&]:invisible ${
        home
          ? "pointer-events-none"
          : "bg-fuselage text-night [body:has(>main>.bg-night)_&]:bg-night [body:has(>main>.bg-night)_&]:text-fuselage"
      }`}
    >
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between">
        <Link
          href="/"
          onClick={() => home && window.scrollTo(0, 0)}
          className={`pointer-events-auto -ml-3 rounded px-3 py-2 font-display text-2xl font-bold leading-7 tracking-wider ${
            home ? "bg-night text-fuselage focus-visible:-outline-offset-4" : ""
          }`}
        >
          {site.name}
        </Link>
        <SiteMenu />
      </div>
    </header>
  );
}
