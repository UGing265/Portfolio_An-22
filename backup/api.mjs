// What backup.mjs and restore.mjs share: plain fetch against Supabase, signed in as the owner. No packages.
// Nothing printed here may hold the password, a token or post text: messages carry paths, statuses and short codes only.

export const BUCKET = "media";
/** A topic with this slug prefix says that a restore into the project has not finished. */
export const MARKER = "dang-khoi-phuc-";

/** An error whose message is safe to print. */
export class Fail extends Error {}

const SEGMENT = "[A-Za-z0-9_-][A-Za-z0-9._-]*";
const SAFE_PATH = new RegExp(`^${SEGMENT}(/${SEGMENT})*$`);

/** Storage paths become file names on disk, so anything that could leave the folder is refused. */
export function filePath(path) {
  if (!SAFE_PATH.test(path)) throw new Fail("Có đường dẫn ảnh lạ trong bảng media, dừng lại để không ghi ra ngoài thư mục.");
  return path;
}

export async function run(work) {
  try {
    await work();
  } catch (error) {
    // Other errors may quote data (a JSON parse error does), so only their code is shown.
    console.error(error instanceof Fail ? error.message : `Lỗi không mong đợi (${error.code ?? error.name}).`);
    process.exitCode = 1;
  }
}

function settings() {
  const names = ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "OWNER_EMAIL", "OWNER_PASSWORD"];
  const missing = names.filter((name) => !process.env[name]);
  if (missing.length) throw new Fail(`Thiếu biến môi trường: ${missing.join(", ")}`);
  const [url, key, email, password] = names.map((name) => process.env[name]);
  const { protocol, hostname } = URL.canParse(url) ? new URL(url) : {};
  if (protocol !== "https:" && hostname !== "127.0.0.1" && hostname !== "localhost") throw new Fail("SUPABASE_URL phải là địa chỉ https.");
  return { url: url.replace(/\/+$/, ""), key, email, password };
}

/** Signs in, makes sure the account is an admin, and returns what the two scripts need. */
export async function connect() {
  const { url, key, email, password } = settings();
  let token;

  async function call(method, path, { body, headers, accept = () => false } = {}) {
    const where = `${method} ${path.split("?")[0]}`;
    let response, bytes;
    try {
      response = await fetch(url + path, {
        method,
        headers: { apikey: key, ...(token && { authorization: `Bearer ${token}` }), ...headers },
        body,
        signal: AbortSignal.timeout(60_000),
      });
      bytes = Buffer.from(await response.arrayBuffer());
    } catch {
      throw new Fail(`Mất kết nối: ${where}`);
    }
    const parse = () => {
      try {
        return JSON.parse(bytes.toString());
      } catch {
        throw new Fail(`Máy chủ trả lời không đọc được: ${where}`);
      }
    };
    if (response.ok) return { bytes, parse };
    let code = "";
    try {
      const sent = parse();
      code = [sent.error_code, sent.code, sent.statusCode].find((value) => typeof value === "string" && /^[\w-]{1,40}$/.test(value)) ?? "";
    } catch {}
    if (accept(code)) return { code };
    throw new Fail(`Yêu cầu thất bại: ${where} (${response.status} ${code})`.replace(" )", ")"));
  }

  const json = (value) => ({ body: JSON.stringify(value), headers: { "content-type": "application/json", prefer: "return=minimal" } });

  try {
    token = (await call("POST", "/auth/v1/token?grant_type=password", json({ email, password }))).parse().access_token;
  } catch (error) {
    throw new Fail(`Đăng nhập thất bại. ${error.message}`);
  }
  if (!token) throw new Fail("Đăng nhập thất bại: không nhận được phiên.");

  // Reading cannot tell an admin apart: everyone may read something. This row is one the database can never
  // store (no name, bad slug). An admin gets as far as that rule; anyone else is stopped by row level security
  // first (42501). Either way nothing is written.
  const probe = await call("POST", "/rest/v1/topics", { ...json({ slug: "!", name: null }), accept: (code) => code === "23502" || code === "23514" || code === "42501" });
  if (probe.code === "42501") throw new Fail("Tài khoản đăng nhập được nhưng không phải chủ trang (không có trong bảng admins).");
  if (!probe.code) throw new Fail("Phép thử quyền chủ trang không bị từ chối như mong đợi, dừng lại.");

  return {
    /** Every row, by id. Read until a page comes back empty: the API caps a page (1000) and may be set lower. */
    async all(table, columns = "*") {
      const rows = [];
      for (let after = ""; ; ) {
        const page = (await call("GET", `/rest/v1/${table}?select=${columns}&order=id.asc&limit=1000${after}`)).parse();
        if (!page.length) return rows;
        rows.push(...page);
        after = `&id=gt.${page.at(-1).id}`;
      }
    },
    insert: (table, rows) => call("POST", `/rest/v1/${table}`, json(rows)),
    remove: (table, id) => call("DELETE", `/rest/v1/${table}?id=eq.${id}`),
    download: async (path) => (await call("GET", `/storage/v1/object/${BUCKET}/${filePath(path)}`)).bytes,
    upload: (path, bytes, type) => call("POST", `/storage/v1/object/${BUCKET}/${filePath(path)}`, { body: bytes, headers: { "content-type": type, "x-upsert": "true" } }),
  };
}
