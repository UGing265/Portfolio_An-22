/** The frame of the reading pages: one column on the light background, no 3D. */
export function ReadingPage({ wide, children }: { wide?: boolean; children: React.ReactNode }) {
  return <div className={`mx-auto min-h-[75svh] px-6 pt-28 pb-16 ${wide ? "max-w-5xl" : "max-w-[44rem]"}`}>{children}</div>;
}

export function PageTitle({ title, intro }: { title: string; intro: string }) {
  return (
    <header className="pb-8">
      <h1 className="font-display text-[clamp(3.5rem,10vw,6rem)] font-bold uppercase leading-[1.05]">{title}</h1>
      <p className="mt-3 text-steel">{intro}</p>
    </header>
  );
}

/** The one sentence of an empty or unreachable page. */
export function Notice({ children }: { children: React.ReactNode }) {
  return <p className="border-t border-night/15 py-10">{children}</p>;
}

export const UNAVAILABLE_TEXT = "Chưa tải được nội dung. Bạn thử lại sau một lúc nhé.";
