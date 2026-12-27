import type { Chapter as ChapterContent } from "@/content/chapters";

const tones: Record<ChapterContent["tone"], string> = {
  dawn: "bg-dawn text-night",
  blue: "bg-sky text-night",
  light: "bg-fuselage text-night",
  dark: "bg-night text-fuselage",
};

type ChapterProps = {
  chapter: ChapterContent;
  isFirst: boolean;
  /** Picture beside the text on desktop, above it on mobile. */
  media?: React.ReactNode;
  children?: React.ReactNode;
};

export function Chapter({ chapter, isFirst, media, children }: ChapterProps) {
  const { id, title, text, tone, date, action } = chapter;
  const Heading = isFirst ? "h1" : "h2";
  const headingId = `${id}-title`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`flex min-h-[calc(100svh-4rem)] px-6 ${
        media ? "relative flex-col pb-12 wide:flex-row wide:items-center wide:py-16 short:py-3" : "items-center py-16"
      } ${tones[tone]}`}
    >
      {media}
      <div className="mx-auto w-full max-w-5xl">
        <div className={media ? "wide:w-[22rem]" : ""}>
          {date && <p className="font-mono text-sm text-steel">{date}</p>}
          <Heading
            id={headingId}
            className="text-balance font-display text-[clamp(2.5rem,11vw,8rem)] font-bold uppercase leading-[1.1] short:text-6xl"
          >
            {title}
          </Heading>
          <p className="mt-4 max-w-[68ch] short:mt-2">{text}</p>
          {action && (
            <a
              href={action.href}
              className="mt-8 inline-block short:mt-4 rounded bg-prop px-6 py-3 font-semibold text-night transition-transform duration-200 hover:-translate-y-0.5"
            >
              {action.label}
            </a>
          )}
          {children}
        </div>
      </div>
    </section>
  );
}
