import Link from "next/link";
import { fieldClass, quietButton } from "@/components/editor/field";
import { listHref, sortLabel, type ListParams } from "@/lib/admin/post-list";
import { stateLabel, type PostState } from "@/lib/admin/post-state";
import { kindLabel } from "@/lib/post-content";

type Props = { params: ListParams; counts: Record<"all" | PostState, number>; topics: { id: string; name: string }[] };

/** The counts are the state filter; the rest is a plain GET form, so it lands in the address. */
export function ListFilters({ params, counts, topics }: Props) {
  const tabs = [["all", "Tất cả"], ["public", stateLabel.public], ["private", stateLabel.private], ["draft", stateLabel.draft]] as const;
  const select = (name: "kind" | "topic" | "sort", label: string, options: [string, string][]) => (
    <label className="block min-w-0 text-sm">
      {label}
      <select name={name} defaultValue={params[name] ?? ""} className={fieldClass}>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="space-y-4 pb-5">
      <nav aria-label="Lọc theo trạng thái">
        <ul className="flex flex-wrap gap-2">
          {tabs.map(([value, label]) => {
            const current = (params.state ?? "all") === value;
            return (
              <li key={value}>
                <Link
                  href={listHref({ ...params, state: value === "all" ? undefined : value })}
                  aria-current={current || undefined}
                  className={`press inline-block rounded border px-3 py-1.5 ${current ? "border-night bg-night text-fuselage" : "border-night/25 bg-white hover:border-night"}`}
                >
                  {label} <span className="font-mono text-sm">{counts[value]}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {/* A new key puts the fields back to what the address says, after a link or Back. */}
      <form key={listHref(params)} action="/admin" role="search" className="grid items-end gap-3 sm:grid-cols-3 lg:grid-cols-[minmax(0,1fr)_10rem_12rem_12rem_auto]">
        {params.state && <input type="hidden" name="state" value={params.state} />}
        <label className="block text-sm sm:col-span-3 lg:col-span-1">
          Tìm bài
          <input type="search" name="q" defaultValue={params.q} className={fieldClass} />
        </label>
        {select("kind", "Loại", [["", "Mọi loại"], ...Object.entries(kindLabel)])}
        {select("topic", "Chủ đề", [["", "Mọi chủ đề"], ...topics.map((topic): [string, string] => [topic.id, topic.name])])}
        {select("sort", "Sắp xếp", Object.entries(sortLabel))}
        <button type="submit" className={`${quietButton} sm:col-span-3 lg:col-span-1`}>
          Lọc
        </button>
      </form>
    </div>
  );
}
