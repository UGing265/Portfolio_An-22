// Asks the owner's real project, as a guest, whether the permissions hold. Every insert it tries is invalid on
// purpose: if a permission were missing, a constraint would still reject the row, so nothing is ever left behind.
import { createClient } from "@supabase/supabase-js";

const NAMES = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"];
const missing = NAMES.filter((name) => !process.env[name]);
if (missing.length) {
  console.error(`Missing ${missing.join(" and ")}. Put them in .env.local (see .env.example).`);
  process.exit(1);
}
const [url, key] = NAMES.map((name) => process.env[name]);
const guest = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

let failed = false;
const report = (ok, label, why = "") => {
  failed ||= !ok;
  console.log(`${ok ? "ok  " : "FAIL"}  ${label}${ok || !why ? "" : `: ${why}`}`);
};
const refused = ({ error }, label) => report(error?.code === "42501", label, error ? `${error.code} ${error.message}` : "was allowed");

const topics = await guest.from("topics").select("slug");
report(!topics.error && topics.data.length >= 4, "topics are readable", topics.error?.message ?? "fewer than 4");
refused(await guest.from("admins").select("user_id"), "admins is refused");

const NOBODY = "00000000-0000-0000-0000-000000000000";
const INVALID = {
  topics: { slug: "Not A Slug", name: "check" },
  posts: { topic_id: NOBODY, slug: "Not A Slug", title: "check", kind: "article" },
  media: { kind: "image" },
  admins: { user_id: NOBODY },
};
for (const [table, row] of Object.entries(INVALID)) refused(await guest.from(table).insert(row), `insert into ${table} is refused`);

/** Every file the guest can list, folders walked. */
async function files(folder = "") {
  const { data, error } = await guest.storage.from("media").list(folder, { limit: 1000 });
  if (error) throw new Error(error.message);
  const found = [];
  for (const { name, id } of data) {
    const path = folder ? `${folder}/${name}` : name;
    found.push(...(id ? [path] : await files(path)));
  }
  return found;
}

try {
  const listed = await files();
  const media = await guest.from("media").select("storage_path").not("storage_path", "is", null);
  if (media.error) throw new Error(media.error.message);
  const readable = new Set(media.data.map((row) => row.storage_path));
  const hidden = listed.filter((path) => !readable.has(path));
  // An empty listing proves nothing: say so instead of passing.
  if (!listed.length) console.log("skip  bucket lists no hidden file: it lists nothing, upload a private picture and run again");
  else report(!hidden.length, `bucket lists no hidden file (${listed.length} listed)`, `${hidden.length} listed without a readable media row`);
} catch (error) {
  report(false, "bucket lists no hidden file", error.message);
}
process.exit(failed ? 1 : 0);
