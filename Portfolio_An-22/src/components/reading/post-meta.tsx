const date = new Intl.DateTimeFormat("vi-VN", { dateStyle: "long", timeZone: "Asia/Ho_Chi_Minh" });

/** Kind, topic and date, on the dark reading pages. */
export function PostMeta({ topic, publishedAt, kind }: { topic?: string; publishedAt: string | null; kind?: string }) {
  return (
    <p className="flex flex-wrap gap-x-3 font-mono text-sm text-sky">
      {kind && <span>{kind}</span>}
      {topic && <span>{topic}</span>}
      {publishedAt && <time dateTime={publishedAt}>{date.format(new Date(publishedAt))}</time>}
    </p>
  );
}
