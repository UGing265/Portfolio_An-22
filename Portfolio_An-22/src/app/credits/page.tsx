import type { Metadata } from "next";
import { PageTitle, ReadingPage } from "@/components/reading/reading-page";
import { site } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

const linkClass = "text-sky underline underline-offset-4";
const { label, pageIntro, intro, model, license } = site.credit;

export const metadata: Metadata = pageMetadata({ title: label, description: pageIntro, path: "/credits" });

export default function CreditsPage() {
  return (
    <ReadingPage dark>
      <PageTitle title={label} intro={pageIntro} />
      <p className="border-t border-fuselage/25 py-7">
        {intro}{" "}
        <a href={model.href} className={linkClass}>
          {model.label}
        </a>
        ,{" "}
        <a href={license.href} className={linkClass}>
          {license.label}
        </a>
        .
      </p>
    </ReadingPage>
  );
}
