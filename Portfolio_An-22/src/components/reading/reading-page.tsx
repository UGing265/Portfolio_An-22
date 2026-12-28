/**
 * The frame of the reading pages, no 3D. `dark` is the look of the public ones; the night block is a direct
 * child of main, which is what turns the header strip dark too.
 */
export function ReadingPage({ wide, dark, children }: { wide?: boolean; dark?: boolean; children: React.ReactNode }) {
  if (!dark) return <div className={`relative mx-auto min-h-[75svh] px-6 pt-28 pb-16 ${wide ? "max-w-5xl" : "max-w-[44rem]"}`}>{children}</div>;
  // The dark pages start on the wordmark's left edge, as /projects does, narrow or wide.
  return (
    <div className="@container bg-night text-fuselage">
      <div className="relative mx-auto min-h-[75svh] max-w-[67rem] px-6 pt-24 pb-16">{wide ? children : <div className="max-w-[41rem]">{children}</div>}</div>
    </div>
  );
}

/** `compact`: for a page whose first content has to show without scrolling. */
export function PageTitle({ title, intro, compact }: { title: string; intro: string; compact?: boolean }) {
  return (
    <header className={`relative ${compact ? "" : "pb-8"}`}>
      <h1 className={`font-display font-bold uppercase leading-[1.15] ${compact ? "text-6xl" : "text-[clamp(3.5rem,10vw,6rem)]"}`}>{title}</h1>
      <p className={`${compact ? "" : "mt-3"} text-steel [.bg-night_&]:text-sky`}>{intro}</p>
    </header>
  );
}

/** The one sentence of an empty or unreachable page. */
export function Notice({ children }: { children: React.ReactNode }) {
  return <div className="relative border-t border-current/20 py-10">{children}</div>;
}

export const UNAVAILABLE_TEXT = "Chưa tải được nội dung. Bạn thử lại sau một lúc nhé.";
