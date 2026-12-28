import type { Metadata } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono, Saira_Extra_Condensed } from "next/font/google";
import { COVER_SCRIPT } from "@/components/flight/loading-cover";
import { lookForHour } from "@/components/flight/look-hours";
import { SiteFooter } from "@/components/ui/site-footer";
import { SiteNavbar } from "@/components/ui/site-navbar";
import { site } from "@/content/site";
import "./globals.css";
import "./stills.css";
import "./shots.css";
import "./hold.css";
import "./overview.css";
import "./menu.css";
import "./menu-entries.css";
import "./loading.css";

const saira = Saira_Extra_Condensed({
  subsets: ["vietnamese", "latin"],
  weight: "700",
  variable: "--font-saira",
});

const beVietnam = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "600"],
  variable: "--font-be-vietnam",
});

const jetBrains = JetBrains_Mono({
  subsets: ["vietnamese", "latin"],
  weight: "400",
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s - ${site.name}` },
  description: site.description,
};

// Runs before first paint: the page is prerendered, so only the browser knows the visitor's hour.
const byHour = JSON.stringify(Array.from({ length: 24 }, (_, hour) => lookForHour(hour)));
const setLook = `var l=new URLSearchParams(location.search).get("look");document.documentElement.dataset.look=/^[a-d]$/.test(l)?l:${byHour}[new Date().getHours()]`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={`${saira.variable} ${beVietnam.variable} ${jetBrains.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: setLook }} />
        <script dangerouslySetInnerHTML={{ __html: COVER_SCRIPT }} />
      </head>
      {/* Browser extensions write on <body> before React starts. */}
      <body suppressHydrationWarning>
        <a
          href="#noi-dung"
          className="sr-only rounded bg-night px-4 py-2 text-fuselage focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-20"
        >
          {site.skipLink}
        </a>
        <SiteNavbar />
        <main id="noi-dung" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
