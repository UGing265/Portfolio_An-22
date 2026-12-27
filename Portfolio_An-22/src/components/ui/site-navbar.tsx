import Link from "next/link";
import { site } from "@/content/site";

export function SiteNavbar() {
  return (
    <header className="sticky top-0 z-10 h-16 border-b border-night/15 bg-fuselage px-6">
      <nav aria-label={site.navLabel} className="mx-auto flex h-full max-w-5xl items-center justify-between">
        <Link href="/" className="font-display text-2xl font-bold tracking-wider">
          {site.name}
        </Link>
        <ul className="flex gap-5">
          {site.nav.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className="block py-2 text-cobalt underline-offset-4 hover:underline">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
