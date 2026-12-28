import { MAX, stateLabel, type PostState } from "@/lib/admin/post-state";
import { kindLabel } from "@/lib/post-content";
import { fieldClass } from "./field";
import type { Fields } from "./use-post";

type Props = { fields: Fields; change: (patch: Partial<Fields>) => void; topics: { id: string; name: string }[] };

export function PostFields({ fields, change, topics }: Props) {
  return (
    <>
      <label className="block">
        Tiêu đề
        <input name="title" value={fields.title} maxLength={MAX.title} onChange={(e) => change({ title: e.target.value })} className={`${fieldClass} font-semibold`} />
      </label>
      <label className="block">
        Đường dẫn
        <input name="slug" value={fields.slug} maxLength={MAX.slug} spellCheck={false} autoCapitalize="none" onChange={(e) => change({ slug: e.target.value })} className={`${fieldClass} font-mono text-sm`} />
      </label>
      <label className="block">
        Tóm tắt
        <textarea name="excerpt" value={fields.excerpt} maxLength={MAX.excerpt} rows={2} onChange={(e) => change({ excerpt: e.target.value })} className={fieldClass} />
      </label>
      <div className="grid gap-5 sm:grid-cols-3">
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
        <label className="block">
          Loại
          <select name="kind" value={fields.kind} onChange={(e) => change({ kind: e.target.value as Fields["kind"] })} className={fieldClass}>
            {Object.entries(kindLabel).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          Trạng thái
          <select name="state" value={fields.state} onChange={(e) => change({ state: e.target.value as PostState })} className={fieldClass}>
            {Object.entries(stateLabel).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </>
  );
}
