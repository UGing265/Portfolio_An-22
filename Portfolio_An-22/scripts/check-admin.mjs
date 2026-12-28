// Runs sign-in and every admin action of the production build against a stand-in API. Run `npm run build` first.
import assert from "node:assert/strict";
import { OTHER, OWNER, TOPIC } from "./admin-stand-in.mjs";
import { call, check, cookieOf, database, get, input, login, media, posts, start, stop, upload, WEBP } from "./admin-client.mjs";
import { writing } from "./check-admin-writing.mjs";
import { editing } from "./check-admin-editor.mjs";

try {
  await start();
  let owner, other;

  await check("signed out: every admin page sends to /login, every action refuses, nothing is written", async () => {
    for (const path of ["/admin", "/admin/posts/new", `/admin/posts/${TOPIC}`, `/admin/posts/new?id=${TOPIC}`]) {
      const page = await get(path);
      assert.equal(page.status, 307, path);
      assert.equal(page.headers.get("location"), "/login", path);
    }
    const calls = [call("savePost", [input()]), call("deletePost", [TOPIC]), call("addYoutube", [TOPIC, "https://youtu.be/abcdefghijk"]), upload(TOPIC, WEBP)];
    for (const answer of await Promise.all(calls)) assert.equal(answer.result?.ok, false, answer.text.slice(0, 200));
    assert.equal((await call("signOut", [])).redirect?.split(";")[0], "/login");
    assert.equal(posts().length + media().length + database.files.size, 0);
    assert.ok(database.state.requests.every(({ url }) => !url.pathname.startsWith("/rest/")), "the database was asked");
  });

  await check("login: noindex, never cached; a wrong email and a wrong password get the same message", async () => {
    const page = await get("/login");
    assert.equal(page.status, 200);
    assert.match(page.html, /<meta name="robots" content="noindex, nofollow"/);
    assert.match(page.headers.get("cache-control"), /no-store/);
    const [password, email] = await Promise.all([login({ ...OWNER, password: "sai" }), login({ ...OWNER, email: "la@example.com" })]);
    assert.equal(password.result?.error, "Email hoặc mật khẩu không đúng.", password.text.slice(0, 300));
    assert.equal(email.result?.error, password.result.error);
    assert.equal(password.cookie, "");
  });

  await check("sign in: to /admin with a session cookie, empty state, noindex", async () => {
    const answer = await login(OWNER);
    assert.equal(answer.redirect?.split(";")[0], "/admin", answer.text.slice(0, 300));
    owner = answer.cookie;
    other = (await login(OTHER)).cookie;
    const page = await get("/admin", owner);
    assert.equal(page.status, 200);
    assert.ok(page.html.includes("Chưa có bài nào") && page.html.includes("Viết bài"));
    assert.match(page.html, /noindex/);
    assert.match(page.headers.get("cache-control"), /no-store/);
  });

  await check("forged and expired sessions are refused; an expired one with a live refresh token is renewed", async () => {
    const real = database.session({ id: "x", email: OWNER.email, admin: true });
    const forged = { ...real, access_token: `${real.access_token}x`, refresh_token: "none" };
    const expired = { ...database.session({ id: "x", email: OWNER.email, admin: true }, -60), refresh_token: "none" };
    for (const cookie of [cookieOf(forged), cookieOf(expired), "sb-127-auth-token=rubbish"]) {
      assert.equal((await get("/admin", cookie)).status, 307);
      assert.equal((await call("savePost", [input()], cookie)).result?.ok, false);
    }
    assert.equal(posts().length, 0);
    const stale = database.session({ id: "00000000-0000-4000-8000-0000000000a1", email: OWNER.email, admin: true }, -60);
    const page = await get("/admin", cookieOf(stale));
    assert.equal(page.status, 200);
    assert.match(page.headers.getSetCookie().join(), /sb-127-auth-token=base64-/);
    assert.match(page.headers.get("cache-control"), /no-store/);
  });

  await check("a signed-in non-admin is told so and writes nothing", async () => {
    const saved = await call("savePost", [input()], other);
    assert.match(saved.result?.error ?? "", /chưa được cấp quyền viết/);
    assert.equal(posts().length, 0);
  });

  await writing({ owner, other });
  await editing({ owner, other });

  await check("sign out clears the session cookie", async () => {
    const answer = await call("signOut", [], owner);
    assert.equal(answer.redirect?.split(";")[0], "/login");
    assert.equal(answer.cookie, "");
  });
} finally {
  stop();
}
