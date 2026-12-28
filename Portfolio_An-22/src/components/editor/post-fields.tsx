import { MAX } from "@/lib/admin/post-state";
import { fieldClass } from "./field";
import { TagInput } from "./tag-input";
import type { Fields } from "./use-post";

type Props = {
  fields: Fields;
  change: (patch: Partial<Fields>) => void;
  topics: { id: string; name: string }[];
  usedTags: string[];
  /** The address of the public post, when saving would change it. */
  oldAddress: string | null;
};

/** The settings beside the text. */
export function PostFields({ fields, change, topics, usedTags, oldAddress }: Props) {
  return (
    <>
      <label className="block">
        Chủ đề
        <select name="topic" value={fields.topicId} onChange={(e) => change({ topicId: e.target.value })} className={fieldClass}>
          {!topics.length && <option value="">Chưa có chủ đề</option>}
          {topics.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topic.name}
            </option>
          ))}
        </select>
      </label>
      <TagInput tags={fields.tags} used={usedTags} change={(tags) => change({ tags })} />
      <div>
        <label className="block">
          Đường dẫn
          <input name="slug" value={fields.slug} maxLength={MAX.slug} spellCheck={false} autoCapitalize="none" onChange={(e) => change({ slug: e.target.value })} className={`${fieldClass} font-mono text-sm`} />
        </label>
        {oldAddress && (
          <p role="alert" className="mt-1 text-sm text-[#a4161a]">
            Đổi đường dẫn thì link cũ /blog/{oldAddress} sẽ không mở được nữa.
          </p>
        )}
      </div>
      <label className="block">
        Tóm tắt
        <textarea name="excerpt" value={fields.excerpt} maxLength={MAX.excerpt} rows={4} onChange={(e) => change({ excerpt: e.target.value })} className={fieldClass} />
      </label>
    </>
  );
}
