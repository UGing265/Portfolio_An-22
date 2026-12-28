import { PostCard, type CardPost } from "./post-card";

/** Words only: no more pictures to sign at the end of a post. */
export function RelatedPosts({ posts }: { posts: (CardPost & { id: string })[] }) {
  if (!posts.length) return null;
  return (
    <aside aria-labelledby="related" className="mx-auto mt-16 max-w-[67rem] px-6">
      <h2 id="related" className="font-display text-3xl font-bold uppercase">
        Đọc tiếp
      </h2>
      <ul className="mt-4 flex flex-wrap gap-4">
        {posts.map((post) => (
          <li key={post.id} className="min-w-0 flex-1 basis-64 border-t-2 border-sky/60 bg-fuselage/5 p-5">
            <PostCard post={post} variant="note" heading="h3" />
          </li>
        ))}
      </ul>
    </aside>
  );
}
