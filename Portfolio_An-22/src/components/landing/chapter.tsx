import type { Chapter as ChapterContent } from "@/content/chapters";

const tones: Record<ChapterContent["tone"], string> = {
  blue: "bg-sky text-night",
  light: "bg-fuselage text-night",
  dark: "bg-night text-fuselage",
};

type ChapterProps = {
  chapter: ChapterContent;
  isFirst: boolean;
  children?: React.ReactNode;
};

export function Chapter({ chapter, isFirst, children }: ChapterProps) {
  const { id, title, text, tone, date, action } = chapter;
  const Heading = isFirst ? "h1" : "h2";
  const headingId = `${id}-title`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`flex min-h-[calc(100svh-4rem)] items-center px-6 py-16 ${tones[tone]}`}
    >
      <div className="mx-auto w-full max-w-5xl">
        {date && <p className="font-mono text-sm text-steel">{date}</p>}
        <Heading
          id={headingId}
          className="font-display text-[clamp(2.5rem,11vw,8rem)] font-bold uppercase leading-[1.1]"
        >
          {title}
        </Heading>
        <p className="mt-4 max-w-[68ch]">{text}</p>
        {action && (
          <a
            href={action.href}
            className="mt-8 inline-block rounded bg-prop px-6 py-3 font-semibold text-night transition-transform duration-200 hover:-translate-y-0.5"
          >
            {action.label}
          </a>
        )}
        {children}
      </div>
    </section>
  );
}
