import { ChapterStill } from "@/components/flight/chapter-still";
import { textSide } from "@/components/flight/framing";
import type { Chapter as ChapterContent } from "@/content/chapters";

const tones: Record<ChapterContent["tone"], string> = {
  blue: "bg-sky text-night on-light",
  light: "bg-fuselage text-night on-light",
  dark: "bg-night text-fuselage",
};

type ChapterProps = {
  chapter: ChapterContent;
  isFirst: boolean;
  /** Where the flight is when this chapter's text rests (flight/framing.ts). */
  progress: number;
  /** Extra scroll before the text (app/page.tsx). */
  lead?: { at: number; hold: number; top: string };
  /** Full-screen scene behind the text. */
  media?: React.ReactNode;
  /** Screens of their own under the text, which then takes a first screen. */
  slides?: React.ReactNode;
};

export function Chapter({ chapter, isFirst, progress, lead, media, slides }: ChapterProps) {
  const { id, title, text, tone, date, action } = chapter;
  const Heading = isFirst ? "h1" : "h2";
  const headingId = `${id}-title`;
  const side = textSide(progress);

  const column = (
      /* Lets drags through to the scene; only the text column takes the pointer. */
      <div className={`mx-auto w-full max-w-5xl ${media ? "pointer-events-none relative" : ""}`}>
        <div data-column="" className={media ? "pointer-events-auto wide:w-[min(22rem,40vw)]" : ""}>
          {date && <p data-date className="font-mono text-sm text-steel">{date}</p>}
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
              className="mt-8 inline-block short:mt-4 primary-button rounded px-6 py-3 font-semibold transition duration-200 hover:-translate-y-0.5"
            >
              {action.label}
            </a>
          )}
        </div>
      </div>
  );

  return (
    <section
      data-first={media ? "" : undefined}
      id={id}
      aria-labelledby={headingId}
      data-slides={slides ? "" : undefined}
      data-progress={lead?.at ?? progress}
      data-lead={lead ? "" : undefined}
      data-side={slides ? undefined : side}
      data-finale={id === "chua-ha-canh" ? "" : undefined}
      className={`px-6 ${
        media
          ? "relative flex min-h-svh flex-col justify-end pt-16 pb-10 wide:justify-center short:pb-3"
          : slides
            ? ""
            : "flex min-h-[calc(100svh-4rem)] items-center py-16"
      } ${tones[tone]}`}
    >
      {media}
      <ChapterStill chapterId={id} />
      {slides ? (
        <>
          <div data-slide="" data-side={side} data-hold className="relative">
            {column}
            {/* The dolly zoom ends here. */}
            <span data-progress="3.6" className="absolute top-[40svh]" />
          </div>
          {slides}
        </>
      ) : lead ? (
        <>
          <span data-progress={lead.hold} className="absolute" style={{ top: lead.top }} />
          <div data-progress={progress} className="w-full">
            {column}
          </div>
        </>
      ) : (
        column
      )}
    </section>
  );
}
