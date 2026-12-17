import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes, scryptSync } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { once } from "node:events";

const secret = () => randomBytes(32).toString("hex");
const email = "smoke@example.invalid";
const password = secret();
const salt = randomBytes(16);
const verifier = "scrypt:" + salt.toString("hex") + ":" + scryptSync(password, salt, 64).toString("hex");
const port = "38142";
const origin = "http://127.0.0.1:" + port;
const post = (data) => ({
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
});
async function check(path, status, options = {}) {
  const response = await fetch(origin + path, { ...options, redirect: "manual" });
  assert.equal(response.status, status, path + " unexpected status");
  console.log(path, status);
  return response;
}

for (const configured of [false, true]) {
  // Isolate the smoke test from real mail, storage and database credentials.
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port], {
    stdio: "inherit",
    env: {
      PATH: process.env.PATH, NODE_ENV: "production",
      AUTH_SECRET: configured ? secret() : "",
      ADMIN_SEED_EMAIL: configured ? email : "",
      ADMIN_SEED_PASSWORD: configured ? verifier : "",
      DATABASE_URL: "mongodb://127.0.0.1:1/smoke",
      MONGODB_URI: "", EMAIL_API_KEY: "", BLOB_READ_WRITE_TOKEN: "",
    },
  });
  try {
    for (let i = 0; i < 100; i++) {
      await wait(100);
      if (server.exitCode !== null) throw Error("Server exited");
      try { await fetch(origin + "/api/admin/me"); break; } catch {}
    }
    const login = "/api/admin/login";
    const me = "/api/admin/me";
    const upload = "/api/admin/upload";
    await check(me, 401);
    await check("/admin", 307);
    await check("/api/admin/health", 401);
    await check("/api/admin/messages", 401);
    await check(login, configured ? 400 : 503, post(null));
    await check(upload, 401, { method: "POST" });
    await check(login, configured ? 401 : 503, post({ email, password: "wrong" }));
    if (!configured) continue;
    const res = await check(login, 200, post({ email, password }));
    const cookie = res.headers.get("set-cookie");
    assert.match(cookie, /HttpOnly/i);
    assert.match(cookie, /Secure/i);
    const headers = { cookie: cookie.split(";")[0] };
    await check(me, 200, { headers });
    await check(me, 401, { headers: { cookie: headers.cookie + ".invalid" } });
    const body = new FormData();
    body.append("file", new Blob(["invalid"], { type: "image/png" }), "test.png");
    await check(upload, 400, { method: "POST", headers, body });
    for (let n = 0; n < 5; n++) await check(login, 401, post({email,password:"wrong"}));
    await check(login, 429, post({email,password:"wrong"}));
    const logout = await check("/api/admin/logout", 200, { method: "POST", headers });
    assert.match(logout.headers.get("set-cookie"), /Max-Age=0/i);
    await check("/api/contact", 400, post({}));
    await check("/api/contact", 400, {...post({}),body:"{"});
    const unavailable = await check("/api/contact", 503, post({
      name: "Smoke test", email, subject: "Local test", message: "No delivery expected.",
    }));
    assert.match((await unavailable.json()).error, /tecrait@sriet\.ac\.in/);
  } finally {
    if (server.exitCode === null) {
      const ended = once(server, "exit");
      server.kill();
      await ended;
    }
  }
}
