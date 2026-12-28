import Link from "next/link";
import { ContourCover } from "@/components/ui/contour-cover";
import { stateLabel, stateOf } from "@/lib/admin/post-state";
import { kindLabel } from "@/lib/post-content";
import { RowMenu } from "./row-menu";

const date = new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });
const badge = { draft: "border border-dashed border-steel text-steel", private: "bg-night text-fuselage", public: "bg-cobalt text-fuselage" };

export type Row = {
  id: string;
  slug: string;
  title: string;
  kind: keyof typeof kindLabel;
  status: string;
  visibility: string;
  updated_at: string;
  topic?: string;
  cover?: string;
};

/** A table on a wide screen; on a phone each row is a small card. */
export function PostTable({ rows }: { rows: Row[] }) {
  return (
    <table className="w-full border-collapse text-left max-md:block">
      <thead className="border-b border-night/30 text-sm text-steel max-md:sr-only">
        <tr>
          <th scope="col" className="w-24 py-2 font-normal">Bìa</th>
          <th scope="col" className="py-2 pr-4 font-normal">Tiêu đề</th>
          <th scope="col" className="py-2 pr-4 font-normal">Loại</th>
          <th scope="col" className="py-2 pr-4 font-normal">Chủ đề</th>
          <th scope="col" className="py-2 pr-4 font-normal">Trạng thái</th>
          <th scope="col" className="py-2 pr-4 font-normal">Sửa lần cuối</th>
          <th scope="col" className="w-12 py-2">
            <span className="sr-only">Thao tác</span>
          </th>
        </tr>
      </thead>
      <tbody className="max-md:block">
        {rows.map((row) => {
          const state = stateOf(row);
          return (
            <tr
              key={row.id}
              className="border-b border-night/15 hover:bg-white max-md:mb-3 max-md:grid max-md:grid-cols-[5rem_minmax(0,1fr)_2.5rem] max-md:items-start max-md:gap-x-3 max-md:rounded max-md:border max-md:bg-white max-md:p-3"
            >
              <td className="py-3 max-md:row-span-3 max-md:py-0">
                <div className="aspect-[16/10] w-20 overflow-hidden rounded border border-night/15 bg-night">
                  {row.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={row.cover} alt="" className="size-full object-contain" />
                  ) : (
                    <ContourCover seed={row.slug} />
                  )}
                </div>
              </td>
              <td className="py-3 pr-4 max-md:col-start-2 max-md:py-0 max-md:pr-0">
                <Link href={`/admin/posts/${row.id}`} className="break-words font-semibold text-cobalt underline-offset-4 hover:underline">
                  {row.title}
                </Link>
              </td>
              <td className="py-3 pr-4 max-md:col-start-2 max-md:py-0 max-md:text-sm max-md:text-steel md:whitespace-nowrap">
                {kindLabel[row.kind]}
                {row.topic && <span className="md:hidden"> · {row.topic}</span>}
              </td>
              <td className="py-3 pr-4 max-md:hidden md:whitespace-nowrap">{row.topic}</td>
              <td className="py-3 pr-4 max-md:col-start-2 max-md:py-0">
                <span className={`inline-block whitespace-nowrap rounded px-2 text-sm ${badge[state]}`}>{stateLabel[state]}</span>
              </td>
              <td className="py-3 pr-4 text-sm text-steel max-md:col-start-2 max-md:py-0">
                <time dateTime={row.updated_at}>{date.format(new Date(row.updated_at))}</time>
              </td>
              <td className="py-3 text-right max-md:col-start-3 max-md:row-start-1 max-md:py-0">
                <RowMenu id={row.id} title={row.title} slug={row.slug} open={state === "public"} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
