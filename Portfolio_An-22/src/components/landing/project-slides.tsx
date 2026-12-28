import Image from "next/image";
import Link from "next/link";
import { PICTURES, projects, type Project, type ProjectImage } from "@/content/projects";
import { FIRST_PROJECT, textSide } from "@/components/flight/framing";
import { TiltFrame } from "./tilt-frame";

const link =
  "inline-flex min-h-11 items-center justify-center rounded border border-current px-5 py-2 font-semibold underline-offset-4 hover:underline";

const find = (project: Project, name?: string) => project.images?.find((image) => image.src.endsWith(`/${name}.webp`));

/** One screen per project, under the chapter's intro. */
export function ProjectSlides() {
  const slides = projects.map((project, index) => {
    const picture = PICTURES[project.slug];
    const screen = find(project, picture?.screen);
    const phone = find(project, picture?.phone);
    // The shots after the intro's: one angle per project.
    const progress = FIRST_PROJECT + index;
    const side = textSide(progress);
    const mirrored = side === "right";

    return (
      <article
        key={project.slug}
        id={project.slug}
        aria-labelledby={`${project.slug}-title`}
        data-slide={screen ? "" : "low"}
        data-progress={progress}
        data-side={side}
        className="mx-auto w-full max-w-5xl"
      >
        <div
          className={`grid w-full items-center gap-6 wide:min-h-[calc(100svh-10rem)] wide:gap-12 ${
            mirrored ? "wide:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]" : "wide:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]"
          }`}
        >
          {/* A solid card on narrow screens, not the fade: a faded link loses the focus that Tab gives it. */}
          {/* Low, under the aircraft. */}
          <div data-card className={`wide:row-start-1 wide:self-end ${mirrored ? "wide:col-start-2" : "wide:col-start-1"}`}>
            <ProjectText project={project} />
          </div>
          {screen && <ProjectPicture screen={screen} phone={phone} mirrored={mirrored} />}
        </div>
      </article>
    );
  });

  // The cargo hold's controls go before the screens, so that Tab meets them in this place (flight/hold-hud.tsx).
  return [<div key="hold" id="hold-hud" />, ...slides];
}

function ProjectText({ project }: { project: Project }) {
  const { slug, title, summary, shortRole, stack, badge, github, website } = project;

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3
          id={`${slug}-title`}
          className="text-balance font-display text-[clamp(2.5rem,5vw,4rem)] font-bold leading-[1.1]"
        >
          {title}
        </h3>
        {badge && <span className="rounded border border-current px-2 font-mono text-sm">{badge}</span>}
      </div>
      <p className="mt-2">{summary}</p>
      <p className="mt-2">{shortRole}</p>
      {stack && <p className="mt-2 font-mono text-sm">{stack}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href={`/projects/${slug}`} className={link}>
          Xem chi tiết<span className="sr-only"> về {title}</span>
        </Link>
        {github && (
          <a href={github} target="_blank" rel="noopener noreferrer" className={link}>
            GitHub<span className="sr-only"> của {title}</span>
          </a>
        )}
        {website && (
          <a href={website} target="_blank" rel="noopener noreferrer" className={link}>
            Mở website<span className="sr-only"> của {title}</span>
          </a>
        )}
      </div>
    </>
  );
}

/** Above the text on a narrow screen, where a phone screenshot, if any, stands in for the desktop one. */
function ProjectPicture({ screen, phone, mirrored }: { screen: ProjectImage; phone?: ProjectImage; mirrored: boolean }) {
  return (
    // Bleeds past the column to the right, so the frame is nearly a screen wide.
    <TiltFrame
      className={`relative order-first wide:order-none wide:row-start-1 ${
        mirrored ? "wide:col-start-1 wide:ml-[min(0px,calc(32rem-50vw+1.5rem))]" : "wide:col-start-2 wide:mr-[min(0px,calc(32rem-50vw+1.5rem))]"
      }`}
    >
      <Image
        src={screen.src}
        alt={screen.alt}
        width={screen.width}
        height={screen.height}
        sizes="(orientation: landscape) 55vw, 100vw"
        className={`h-auto w-full border border-current ${phone ? "hidden wide:block" : ""}`}
      />
      {phone && (
        <Image
          src={phone.src}
          alt={phone.alt}
          width={phone.width}
          height={phone.height}
          sizes="(orientation: landscape) 12rem, 60vw"
          className="mx-auto h-[40svh] w-auto border border-current wide:absolute wide:-bottom-8 wide:-left-6 wide:h-auto wide:w-[22%]"
        />
      )}
    </TiltFrame>
  );
}
