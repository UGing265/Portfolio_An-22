import { flight } from "@/content/flight";
import { shotAt } from "./framing";
import { LOOKS } from "./looks";

const percent = ([x, y]: number[]) => `${x * 100}% ${y * 100}%`;

/**
 * The still picture behind a later chapter, shown only while the live scene is not running (stills.css).
 * Every look is named here; <html data-look> picks one, so only that file downloads.
 */
export function ChapterStill({ chapterId }: { chapterId: string }) {
  const still = flight.stills[chapterId];
  if (!still) return null;

  // The anchors the picture was rendered at keep the aircraft where the live scene has it.
  const shot = shotAt(still.shot);
  const style: Record<string, string> = { "--wide-at": percent(shot.wideAnchor), "--portrait-at": percent(shot.portraitAnchor) };
  for (const [look, { scrim }] of Object.entries(LOOKS)) {
    style[`--wide-${look}`] = `url("/images/an-22-${look}-${still.name}.webp")`;
    style[`--portrait-${look}`] = `url("/images/an-22-${look}-${still.name}-portrait.webp")`;
    style[`--dim-${look}`] = String(scrim);
  }

  return (
    <div role="img" aria-label={still.alt} className="chapter-still" style={style}>
      <div />
    </div>
  );
}
