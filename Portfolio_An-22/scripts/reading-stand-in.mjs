// A small stand-in for the Supabase API on localhost, with obviously fake rows. Used by check-reading-pages.mjs.
import { createServer } from "node:http";

const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

const topics = [
  { id: id(1), slug: "se", name: "Kỹ thuật phần mềm" },
  { id: id(2), slug: "doi-song", name: "Đời sống" },
  { id: id(3), slug: "tieng-anh", name: "Tiếng Anh" },
];

const text = (value, ...marks) => ({ type: "text", text: value, ...(marks.length && { marks }) });
const paragraph = (...content) => ({ type: "paragraph", content });
const link = (href) => ({ type: "link", attrs: { href } });
const item = (value) => ({ type: "listItem", content: [paragraph(text(value))] });
const doc = (...content) => ({ type: "doc", content });

const FULL = doc(
  { type: "heading", attrs: { level: 2 }, content: [text("MẪU tiêu đề hai")] },
  paragraph(text("MẪU đoạn văn giả để thử cột đọc, đủ dài để xuống vài dòng trên cả điện thoại lẫn máy tính bàn. "), text("đậm", { type: "bold" }), text(" "), text("nghiêng", { type: "italic" }), text(" "), text("gạch", { type: "strike" }), text(" "), text("mã", { type: "code" }), { type: "hardBreak" }, text("sau ngắt dòng")),
  paragraph(text("ngoài", link("https://example.com/a")), text(" "), text("thư", link("mailto:a@example.com")), text(" "), text("trong", link("/projects"))),
  paragraph(text("xau-js", link("javascript:alert(1)")), text(" "), text("xau-data", link("data:text/html,x")), text(" "), text("xau-hai-gach", link("//evil.example")), text(" "), text("xau-tab", link("/\t/evil.example"))),
  { type: "heading", attrs: { level: 3 }, content: [text("MẪU tiêu đề ba")] },
  { type: "bulletList", content: [item("gạch đầu dòng một"), item("gạch đầu dòng hai")] },
  { type: "orderedList", content: [item("bước một"), item("bước hai")] },
  { type: "blockquote", content: [paragraph(text("MẪU trích dẫn"))] },
  { type: "codeBlock", content: [text("const mau = 'một dòng mã rất dài để thử cuộn ngang trên màn hình hẹp của điện thoại';")] },
  { type: "horizontalRule" },
  { type: "image", attrs: { mediaId: id(21) } },
  { type: "youtube", attrs: { mediaId: id(22) } },
  { type: "image", attrs: { mediaId: id(99), src: "https://evil.example/x.png" } },
  { type: "khungLa", attrs: { src: "https://evil.example/y.png" }, content: [paragraph(text("chữ trong khối lạ"))] },
);

const post = (n, slug, topic, kind, day, content, tags = []) => ({
  tags,
  id: id(n), topic_id: id(topic), slug, title: `MẪU ${slug}`, excerpt: `Tóm tắt giả của ${slug}.`, kind, published_at: `2026-01-${day}T03:00:00+00:00`, content,
});

export function sample() {
  return {
    topics,
    posts: [
      post(11, "bai-day-du", 1, "article", "20", FULL, ["MẪU thẻ", "Du lịch"]),
      post(12, "nhat-ky-mau", 2, "diary", "10", doc(paragraph(text("MẪU nhật ký")))),
      post(13, "bai-rong", 1, "article", "05", {}),
      post(14, "bai-hong", 1, "article", "04", { type: "doc", content: [null, 5, "x", { type: "text" }, { type: "paragraph", content: "x", marks: 3 }, { type: "text", text: "còn đọc được", marks: [null, { type: "link" }] }] }),
    ],
    media: [
      { id: id(21), post_id: id(11), kind: "image", storage_path: "mau/anh.svg", youtube_id: null, caption: "MẪU chú thích ảnh", created_at: "2026-01-20T00:00:00+00:00" },
      { id: id(22), post_id: id(11), kind: "youtube", storage_path: null, youtube_id: "abcdefghijk", caption: "MẪU chú thích video", created_at: "2026-01-19T00:00:00+00:00" },
      { id: id(23), post_id: null, kind: "image", storage_path: "mau/le.svg", youtube_id: null, caption: "MẪU ảnh không thuộc bài", created_at: "2026-01-18T00:00:00+00:00" },
    ],
  };
}

const picture = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="800" height="500" fill="#8FB4D9"/><text x="400" y="260" font-size="40" text-anchor="middle">ẢNH MẪU</text></svg>';

/**
 * `state.mode`: ok, error, hang, sign-fails, media-hangs or one-unsigned. `state.data` may be changed between requests.
 * `handle` may answer a request itself (see admin-stand-in.mjs) by returning true.
 */
export async function standIn(handle, port = 0) {
  const state = { mode: "ok", data: sample(), requests: [], signed: [] };
  const server = createServer((request, response) => {
    const url = new URL(request.url, "http://localhost");
    const send = (status, body, type = "application/json") => response.writeHead(status, { "content-type": type }).end(type === "application/json" ? JSON.stringify(body) : body);
    state.requests.push({ method: request.method, url, key: request.headers.apikey, auth: request.headers.authorization });
    if (handle?.({ request, response, url, send, state })) return;
    const table = url.pathname.replace("/rest/v1/", "");
    if (request.method === "GET" && url.pathname.startsWith("/storage/")) return send(200, picture, "image/svg+xml");
    if (state.mode === "hang" || (state.mode === "media-hangs" && table === "media")) return;
    if (state.mode === "error") return send(500, { code: "XX000", message: "SECRET-DATABASE-TEXT" });
    if (url.pathname === "/storage/v1/object/sign/media") {
      if (state.mode === "sign-fails") return send(500, { message: "SECRET-DATABASE-TEXT" });
      let body = "";
      request.on("data", (chunk) => (body += chunk));
      return request.on("end", () => {
        state.signed.push(...JSON.parse(body).paths);
        send(200, JSON.parse(body).paths.map((path, index) => (state.mode === "one-unsigned" && index === 0 ? { path, signedURL: null, error: "no" } : { path, signedURL: `/object/sign/media/${path}?token=t`, error: null })));
      });
    }
    let rows = state.data[table];
    if (request.method !== "GET" || !rows) return send(404, {});
    for (const [column, filter] of url.searchParams) {
      if (filter.startsWith("eq.")) rows = rows.filter((row) => String(row[column]) === filter.slice(3));
      if (filter.startsWith("in.")) rows = rows.filter((row) => filter.slice(4, -1).split(",").includes(row[column]));
    }
    const [column, direction] = url.searchParams.get("order")?.split(".") ?? [];
    if (column) rows = [...rows].sort((a, b) => a[column].localeCompare(b[column]) * (direction === "desc" ? -1 : 1));
    const columns = url.searchParams.get("select").split(",");
    send(200, rows.map((row) => Object.fromEntries(columns.map((name) => [name.trim(), row[name.trim()]]))));
  });
  await new Promise((done) => server.listen(port, "127.0.0.1", done));
  const url = `http://127.0.0.1:${server.address().port}`;
  return { state, url, close: () => (server.closeAllConnections(), server.close()) };
}
