import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, createHmac } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import { apply, seed, view } from "./public/domain.js";

mkdirSync("data", { recursive: true });
const db = new DatabaseSync(process.env.DB_PATH || "data/mehr.db");
db.exec(
  "CREATE TABLE IF NOT EXISTS store(id INTEGER PRIMARY KEY, content TEXT NOT NULL)",
);
db.prepare("INSERT OR IGNORE INTO store VALUES (1,?)").run(
  JSON.stringify(seed(process.env.EMPTY === "1")),
);
const read = () =>
  JSON.parse(db.prepare("SELECT content FROM store WHERE id=1").get().content);
const write = db.prepare("UPDATE store SET content=? WHERE id=1");
const secret = randomBytes(32);
const password =
  process.env.MEHR_PASSWORD || randomBytes(9).toString("base64url");
const sign = (id) => createHmac("sha256", secret).update(id).digest("hex");
const types = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  css: "text/css",
  png: "image/png",
  svg: "image/svg+xml",
  woff2: "font/woff2",
};
const port = Number(process.env.PORT || 3000);
let attempts = [];
createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
  );
  if (req.url !== "/api") {
    const file = req.url.split("?")[0].replace(/^\/$/, "/index.html");
    if (/^\/(assets\/)?[\w-]+\.(html|css|js|png|svg|woff2)$/.test(file)) {
      try {
        const data = readFileSync(new URL("./public" + file, import.meta.url));
        res.writeHead(200, { "Content-Type": types[file.split(".").pop()] });
        return res.end(data);
      } catch {}
    }
    return res.writeHead(404).end();
  }
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json");
  const cookies = Object.fromEntries(
    (req.headers.cookie || "").split("; ").map((v) => v.split("=")),
  );
  const owner = /^[a-f0-9]{48}$/.test(cookies.owner)
    ? cookies.owner
    : randomBytes(24).toString("hex");
  let admin = cookies.auth === sign(owner);
  const cookie = "; Path=/; HttpOnly; SameSite=Strict";
  const out = ["owner=" + owner + cookie + "; Max-Age=2592000"];
  try {
    if (req.method === "POST") {
      if (
        req.headers["content-type"] !== "application/json" ||
        req.headers["sec-fetch-site"] === "cross-site"
      )
        return res.writeHead(403).end();
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 4096) return res.writeHead(413).end();
      }
      const a = JSON.parse(body);
      if (a.type === "login" || a.type === "logout") {
        admin = a.type === "login";
        if (admin) {
          attempts = attempts.filter((t) => Date.now() - t < 60000);
          if (attempts.length >= 8)
            throw new Error("Bir daqiqadan so‘ng qayta urining.");
          if (password !== a.password) {
            attempts.push(Date.now());
            throw new Error("Parol xato. Qayta kiriting.");
          }
        }
        out.push(
          "auth=" +
            (admin ? sign(owner) : "") +
            cookie +
            "; Max-Age=" +
            (admin ? 28800 : 0),
        );
      } else {
        db.exec("BEGIN IMMEDIATE");
        try {
          const state = read();
          apply(state, a, owner, admin);
          write.run(JSON.stringify(state));
          db.exec("COMMIT");
        } catch (e) {
          db.exec("ROLLBACK");
          throw e;
        }
      }
    } else if (req.method !== "GET") return res.writeHead(405).end();
    res.setHeader("Set-Cookie", out);
    res.end(JSON.stringify(view(read(), owner, admin)));
  } catch (e) {
    res
      .writeHead(400)
      .end(
        JSON.stringify({
          error: e.code ? "Saqlashda xato. Qayta urining." : e.message,
        }),
      );
  }
}).listen(port, "127.0.0.1", () => {
  console.log("Mehr · http://localhost:" + port);
  if (!process.env.MEHR_PASSWORD)
    console.log("Koordinator paroli (shu ishga tushirish uchun): " + password);
});
