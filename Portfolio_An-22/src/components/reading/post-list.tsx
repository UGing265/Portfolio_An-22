import { ContourCover } from "@/components/ui/contour-cover";
import type { Cover } from "@/lib/media";
import { PostCard, type CardPost } from "./post-card";

type ListPost = CardPost & { id: string };
type Row = { type: "pair" | "pieces" | "notes"; posts: ListPost[] };
type IsNote = (post?: ListPost) => boolean;

/**
 * Rows in the order of the posts, newest first. A note on its own shares a row with the piece before it,
 * else the one after it; neighbouring notes share a row, and so do neighbouring pieces.
 */
function rows(posts: ListPost[], isNote: IsNote) {
  const partner = new Map<number, number>(); // piece -> its note
  posts.forEach((post, index) => {
    if (!isNote(post) || isNote(posts[index - 1]) || isNote(posts[index + 1])) return;
    const piece = [index - 1, index + 1].find((other) => posts[other] && !partner.has(other));
    if (piece !== undefined) partner.set(piece, index);
  });

  const found: Row[] = [];
  for (let index = 0; index < posts.length; index++) {
    if (partner.get(index) === index + 1 || partner.get(index + 1) === index) {
      found.push({ type: "pair", posts: [posts[index], posts[++index]] });
      continue;
    }
    const type = isNote(posts[index]) ? "notes" : "pieces";
    const last = found.at(-1);
    if (last?.type === type) last.posts.push(posts[index]);
    else found.push({ type, posts: [posts[index]] });
  }
  return found;
}

/** The newest large, then rows of pieces and notes. No row is left with a hole. */
export function PostList({ posts, covers }: { posts: ListPost[]; covers: Map<string, Cover> }) {
  const [lead, ...rest] = posts;
  // Diary entries, and whatever has no picture, are words only.
  const isNote: IsNote = (post) => post !== undefined && (post.kind === "diary" || !covers.has(post.id));
  // The large side of a row changes from one uneven row to the next.
  let uneven = 0;
  return (
    <div className="relative space-y-12">
      <PostCard post={lead} cover={covers.get(lead.id)} variant="lead" />
      {rows(rest, isNote).map(({ type, posts: run }) => {
        if (type === "pair") {
          const flip = uneven++ % 2 === 1;
          return (
            <ul key={run[0].id} className="grid gap-x-8 gap-y-8 md:grid-cols-12">
              {run.map((post) =>
                isNote(post) ? (
                  <li key={post.id} className={`relative min-w-0 border-t-2 border-sky/60 bg-fuselage/5 p-6 *:justify-end md:col-span-5 ${flip ? "md:order-1" : "md:order-2"}`}>
                    <div aria-hidden className="absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_60%)] max-md:hidden">
                      <ContourCover seed={post.slug} className="!bg-transparent" />
                    </div>
                    <PostCard post={post} variant="tall" />
                  </li>
                ) : (
                  <li key={post.id} className={`min-w-0 border-t border-fuselage/25 pt-6 md:col-span-7 ${flip ? "md:order-2" : "md:order-1"}`}>
                    <PostCard post={post} cover={covers.get(post.id)} variant="piece" />
                  </li>
                ),
              )}
            </ul>
          );
        }
        if (type === "notes") {
          return (
            // Flexed: the notes of the last line stretch over it.
            <ul key={run[0].id} className="flex flex-wrap gap-4">
              {run.map((post) => (
                <li key={post.id} className="min-w-0 flex-1 basis-72 border-t-2 border-sky/60 bg-fuselage/5 p-5">
                  <PostCard post={post} variant="note" />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <ul key={run[0].id} className="grid gap-x-8 gap-y-12 md:grid-cols-2">
            {run.map((post, index) => {
              const alone = run.length % 2 === 1 && index === run.length - 1;
              return (
                <li key={post.id} className={`min-w-0 border-t border-fuselage/25 pt-6 ${alone ? "md:col-span-2" : ""}`}>
                  <PostCard post={post} cover={covers.get(post.id)} variant={alone ? "wide" : "piece"} flip={alone && uneven++ % 2 === 1} />
                </li>
              );
            })}
          </ul>
        );
      })}
    </div>
  );
}
