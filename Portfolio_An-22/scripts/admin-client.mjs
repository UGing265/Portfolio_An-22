// What check-admin*.mjs share: the stand-in, the built app and calls made the way the browser makes them.
import { readFileSync } from "node:fs";
import { adminStandIn, TOPIC } from "./admin-stand-in.mjs";
import { nextServer } from "./next-server.mjs";

const manifest = JSON.parse(readFileSync(new URL("../.next/server/server-reference-manifest.json", import.meta.url))).node;
const actionId = (name) => Object.keys(manifest).find((id) => manifest[id].exportedName === name);
const PAGE = { signIn: "/login", signOut: "/admin" };
export const WEBP = Buffer.concat([Buffer.from("RIFF\x10\x00\x00\x00WEBPVP8 ", "latin1"), Buffer.alloc(32, 7)]);

export const database = await adminStandIn();
let server;
let failed = false;

export const start = async () => (server = await nextServer(database.url, "test-key"));
export const stop = () => {
  server?.stop();
  database.close();
  process.exitCode = failed ? 1 : 0;
};

export const cookieOf = (session) => `sb-127-auth-token=base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}`;

export async function get(path, cookie = "") {
  const response = await fetch(server.origin + path, { headers: { cookie }, redirect: "manual", signal: AbortSignal.timeout(20000) });
  const raw = await response.text();
  return { status: response.status, headers: response.headers, raw, html: raw.replace(/<script\b[\s\S]*?<\/script>|<!--[\s\S]*?-->/g, "") };
}

/** Calls a Server Action the way the browser does. */
export async function call(name, args, cookie = "") {
  const form = args.find((arg) => arg instanceof FormData);
  let body = JSON.stringify(args);
  if (form) {
    body = new FormData();
    for (const [key, value] of form) body.append(`_1_${key}`, value);
    body.append("0", JSON.stringify(args.map((arg) => (arg === form ? "$K1" : arg))));
  }
  const response = await fetch(server.origin + (PAGE[name] ?? "/admin/posts/new"), {
    method: "POST",
    headers: { "next-action": actionId(name), accept: "text/x-component", origin: server.origin, cookie, ...(!form && { "content-type": "text/plain;charset=UTF-8" }) },
    body,
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
  const text = await response.text();
  let result;
  for (const line of text.split("\n")) {
    const match = line.match(/^[0-9a-f]+:(\{.*\})$/);
    if (!match) continue;
    // React writes undefined as "$undefined".
    const value = JSON.parse(match[1], (_, item) => (item === "$undefined" ? undefined : item));
    if ("ok" in value || "error" in value) result = value;
  }
  const cookies = response.headers.getSetCookie().map((item) => item.split(";")[0]).filter((item) => !item.endsWith("="));
  return { status: response.status, result, text, redirect: response.headers.get("x-action-redirect"), cookie: cookies.join("; ") };
}

export const login = (who) => {
  const form = new FormData();
  form.set("email", who.email);
  form.set("password", who.password);
  return call("signIn", [null, form]);
};

export const doc = (...content) => JSON.stringify({ type: "doc", content });
export const paragraph = (text, marks) => ({ type: "paragraph", content: [{ type: "text", text, ...(marks && { marks }) }] });
export const input = (patch) => ({ id: null, seenAt: posts().find((post) => post.id === patch?.id)?.updated_at ?? null, title: "MẪU bài", slug: "mau-bai", excerpt: "", topicId: TOPIC, kind: "article", state: "draft", tags: [], coverId: null, coverAlt: "", content: doc(paragraph("chữ")), ...patch });

export const upload = (postId, bytes, cookie) => {
  const form = new FormData();
  form.set("postId", postId);
  form.set("file", new File([bytes], "anh.webp", { type: "image/webp" }));
  return call("uploadImage", [form], cookie);
};

export const posts = () => database.state.data.posts;
export const media = () => database.state.data.media;

export async function check(name, work) {
  database.flags.fail = "";
  try {
    await work();
    console.log(`ok    ${name}`);
  } catch (error) {
    failed = true;
    console.log(`FAIL  ${name}: ${error.message.split("\n").slice(0, 6).join(" ")}`);
  }
}

