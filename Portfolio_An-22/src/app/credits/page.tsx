import type { Metadata } from "next";
import { PageTitle, ReadingPage } from "@/components/reading/reading-page";
import { site } from "@/content/site";

const linkClass = "text-cobalt underline underline-offset-4";
const { label, pageIntro, intro, model, license } = site.credit;

export const metadata: Metadata = { title: `${label} - ${site.name}`, description: pageIntro };

export default function CreditsPage() {
  return (
    <ReadingPage>
      <PageTitle title={label} intro={pageIntro} />
      <p className="border-t border-night/15 py-7">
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
