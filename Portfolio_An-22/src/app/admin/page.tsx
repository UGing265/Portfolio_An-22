import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/login/actions";
import { quietButton } from "@/components/editor/field";
import { Notice, PageTitle, ReadingPage, UNAVAILABLE_TEXT } from "@/components/reading/reading-page";
import { stateLabel, stateOf } from "@/lib/admin/post-state";
import { signedIn } from "@/lib/admin/session";
import { kindLabel } from "@/lib/post-content";

const date = new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });

const badge = { draft: "border border-dashed border-steel text-steel", private: "bg-night text-fuselage", public: "bg-cobalt text-fuselage" };

export default async function AdminPage() {
  const db = await signedIn();
  if (!db) redirect("/login");
  const [posts, topics] = await Promise.all([
    db.from("posts").select("id, topic_id, title, kind, status, visibility, updated_at").order("updated_at", { ascending: false }),
    db.from("topics").select("id, name"),
  ]);
  const topicName = new Map(topics.data?.map((topic) => [topic.id, topic.name]));

  return (
    <ReadingPage>
      <PageTitle title="Bài của bạn" intro="Bài sửa gần nhất ở trên." />
      <div className="flex flex-wrap items-center justify-between gap-3 pb-6">
        <Link href="/admin/posts/new" className="primary-button on-light rounded px-5 py-2 font-semibold">
          Viết bài
        </Link>
        <form action={signOut}>
          <button type="submit" className={quietButton}>
            Đăng xuất
          </button>
        </form>
      </div>
      {posts.error ? (
        <Notice>{UNAVAILABLE_TEXT}</Notice>
      ) : !posts.data.length ? (
        <Notice>Chưa có bài nào. Bấm Viết bài để bắt đầu.</Notice>
      ) : (
        <ul className="border-t border-night/15">
          {posts.data.map((post) => {
            const state = stateOf(post);
            return (
              <li key={post.id} className="border-b border-night/15 py-4">
                <p className="flex flex-wrap items-center gap-x-3 font-mono text-sm text-steel">
                  <span className={`rounded px-2 ${badge[state]}`}>{stateLabel[state]}</span>
                  <span>{kindLabel[post.kind]}</span>
                  <span>{topicName.get(post.topic_id)}</span>
                  <time dateTime={post.updated_at}>{date.format(new Date(post.updated_at))}</time>
                </p>
                <Link href={`/admin/posts/${post.id}`} className="mt-1 inline-block break-words font-semibold text-cobalt underline-offset-4 hover:underline">
                  {post.title}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </ReadingPage>
  );
}
