import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/login/actions";
import { ListFilters } from "@/components/admin/list-filters";
import { PostTable } from "@/components/admin/post-table";
import { quietButton } from "@/components/editor/field";
import { Notice, UNAVAILABLE_TEXT } from "@/components/reading/reading-page";
import { arrange, readListParams } from "@/lib/admin/post-list";
import { stateOf } from "@/lib/admin/post-state";
import { signedIn, type Owner } from "@/lib/admin/session";

/** The covers of the listed posts, signed in one request. Without them the list still reads. */
async function coversOf(db: Owner, ids: string[]) {
  if (!ids.length) return new Map<string, string>();
  const { data } = await db.from("media").select("post_id, storage_path").eq("is_cover", true).in("post_id", ids);
  const paths = data?.flatMap((row) => row.storage_path ?? []) ?? [];
  const signed = paths.length ? await db.storage.from("media").createSignedUrls(paths, 3600) : null;
  const links = new Map(signed?.data?.map(({ path, signedUrl }) => [path, signedUrl]));
  return new Map(data?.flatMap((row) => (row.post_id && links.get(row.storage_path!) ? [[row.post_id, links.get(row.storage_path!)!] as const] : [])));
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const db = await signedIn();
  if (!db) redirect("/login");
  const params = readListParams(await searchParams);
  const [posts, topics] = await Promise.all([
    db.from("posts").select("id, topic_id, slug, title, excerpt, tags, kind, status, visibility, published_at, updated_at").order("updated_at", { ascending: false }),
    db.from("topics").select("id, name").order("name"),
  ]);

  const counts = { all: 0, public: 0, private: 0, draft: 0 };
  posts.data?.forEach((post) => {
    counts.all++;
    counts[stateOf(post)]++;
  });
  const shown = arrange(posts.data ?? [], params);
  const covers = await coversOf(db, shown.map((post) => post.id));
  const topicName = new Map(topics.data?.map((topic) => [topic.id, topic.name]));

  return (
    <div className="mx-auto min-h-[75svh] max-w-[67rem] px-4 pt-24 pb-16 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5">
        <h1 className="font-display text-5xl font-bold uppercase leading-[1.15]">Bài của bạn</h1>
        <div className="flex gap-3">
          <Link href="/admin/posts/new" className="primary-button on-light rounded px-5 py-2 font-semibold">
            Viết bài
          </Link>
          <form action={signOut}>
            <button type="submit" className={quietButton}>
              Đăng xuất
            </button>
          </form>
        </div>
      </div>
      {posts.error ? (
        <Notice>{UNAVAILABLE_TEXT}</Notice>
      ) : !counts.all ? (
        <Notice>Chưa có bài nào. Bấm Viết bài để bắt đầu.</Notice>
      ) : (
        <>
          <ListFilters params={params} counts={counts} topics={topics.data ?? []} />
          {shown.length ? (
            <PostTable rows={shown.map((post) => ({ ...post, topic: topicName.get(post.topic_id), cover: covers.get(post.id) }))} />
          ) : (
            <Notice>
              Không có bài nào khớp.{" "}
              <Link href="/admin" className="text-cobalt underline underline-offset-4">
                Bỏ lọc
              </Link>
            </Notice>
          )}
        </>
      )}
    </div>
  );
}
