"use strict";
/* DayBloom backend — NutriAI-style split (frontend + API + Postgres on Neon, Vercel),
   kept dependency-light: Node built-ins locally, `pg` only when DATABASE_URL is set.
   Local dev without a DB: JSON file store at backend/data/db.json (git-ignored).
   Production: set DATABASE_URL (Neon free tier) + JWT_SECRET on Vercel. */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const SECRET = process.env.JWT_SECRET || "daybloom-dev-secret-change-me";
const DATA_DIR = process.env.VERCEL ? "/tmp/daybloom-data" : path.join(__dirname, "data"); // serverless FS is read-only outside /tmp (deployment plumbing; set DATABASE_URL for durable storage)
const DB_FILE = path.join(DATA_DIR, "db.json");

/* ---------- storage adapters ---------- */
let pool = null, pgReady = null;
function pg() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) {
    const { Pool } = require("pg"); // declared in package.json; installed on Vercel
    pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
    pgReady = pool.query(`
      CREATE TABLE IF NOT EXISTS daybloom_users (
        id TEXT PRIMARY KEY, email TEXT UNIQUE, name TEXT, pass_hash TEXT, created_at TIMESTAMPTZ DEFAULT now());
      CREATE TABLE IF NOT EXISTS daybloom_state (
        user_id TEXT PRIMARY KEY REFERENCES daybloom_users(id) ON DELETE CASCADE,
        state JSONB NOT NULL, updated_at TIMESTAMPTZ DEFAULT now());`);
  }
  return pool;
}
function fileDB() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, "utf8")); }
  catch { return { users: {}, states: {} }; }
}
function saveFileDB(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}
const store = {
  async getUser(id) {
    if (pg()) { await pgReady; const r = await pool.query("SELECT * FROM daybloom_users WHERE id=$1", [id]);
      return r.rows[0] ? { id: r.rows[0].id, email: r.rows[0].email, name: r.rows[0].name, passHash: r.rows[0].pass_hash } : null; }
    return fileDB().users[id] || null;
  },
  async getUserByEmail(email) {
    const norm = String(email || "").trim().toLowerCase();
    if (!norm) return null;
    if (pg()) { await pgReady; const r = await pool.query("SELECT * FROM daybloom_users WHERE LOWER(email)=$1 LIMIT 1", [norm]);
      return r.rows[0] ? { id: r.rows[0].id, email: r.rows[0].email, name: r.rows[0].name, passHash: r.rows[0].pass_hash } : null; }
    return Object.values(fileDB().users).find(u => String(u.email || "").trim().toLowerCase() === norm) || null;
  },
  async putUser(u) {
    if (pg()) { await pgReady;
      await pool.query(`INSERT INTO daybloom_users(id,email,name,pass_hash) VALUES($1,$2,$3,$4)
        ON CONFLICT(id) DO UPDATE SET email=EXCLUDED.email,name=EXCLUDED.name,pass_hash=EXCLUDED.pass_hash`,
        [u.id, u.email || null, u.name || null, u.passHash || null]); return; }
    const db = fileDB(); db.users[u.id] = u; saveFileDB(db);
  },
  async getState(userId) {
    if (pg()) { await pgReady; const r = await pool.query("SELECT state FROM daybloom_state WHERE user_id=$1", [userId]);
      return r.rows[0] ? r.rows[0].state : null; }
    return fileDB().states[userId]?.state || null;
  },
  async putState(userId, state) {
    if (pg()) { await pgReady;
      await pool.query(`INSERT INTO daybloom_state(user_id,state) VALUES($1,$2)
        ON CONFLICT(user_id) DO UPDATE SET state=EXCLUDED.state, updated_at=now()`,
        [userId, JSON.stringify(state)]); return; }
    const db = fileDB(); db.states[userId] = { state, updatedAt: new Date().toISOString() }; saveFileDB(db);
  },
  async deleteUser(userId) {
    if (pg()) { await pgReady; await pool.query("DELETE FROM daybloom_users WHERE id=$1", [userId]); return; }
    const db = fileDB(); delete db.users[userId]; delete db.states[userId]; saveFileDB(db);
  },
};

/* ---------- auth (HMAC token, scrypt passwords — NutriAI uses JWT+bcrypt) ---------- */
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
function sign(userId) {
  const payload = b64({ sub: userId, iat: Date.now(), exp: Date.now() + 90 * 864e5 });
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  return payload + "." + sig;
}
function verify(token) {
  if (!token || typeof token !== "string") return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expect = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  const a = Buffer.from(sig), b = Buffer.from(expect);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try { const p = JSON.parse(Buffer.from(payload, "base64url").toString());
    return p.exp > Date.now() ? p.sub : null; } catch { return null; }
}
function hashPass(pass) {
  const salt = crypto.randomBytes(16).toString("hex");
  return salt + ":" + crypto.scryptSync(pass, salt, 64).toString("hex");
}
function checkPass(pass, stored) {
  if (!stored || typeof pass !== "string" || !pass) return false;
  const [salt, hash] = String(stored).split(":");
  if (!salt || !hash) return false;
  const a = Buffer.from(hash, "hex"), b = crypto.scryptSync(pass, salt, 64);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/* ---------- statistics (computed server-side from stored data, NutriAI-style) ---------- */
const HABIT_TARGETS = { water: 8, gym: 45, sleep: 8, meditation: 10, read: 20, deepwork: 120, skincareAM: 1, skincarePM: 1 };
function computeStats(S) {
  if (!S) return null;
  const habits = S.habits || {};
  const done = Object.entries(HABIT_TARGETS).filter(([k, t]) => (habits[k] || 0) >= t).length;
  const hist = Object.values(S.history || {});
  const today = new Date(); const iso = d => d.toISOString().slice(0, 10);
  const inDays = (date, n) => { const d = new Date(date); const diff = (d - today) / 864e5; return diff >= -1 && diff <= n; };
  const month = today.toISOString().slice(0, 7);
  const monthTx = (S.tx || []).filter(x => String(x.date || "").startsWith(month));
  const spentByCat = {};
  monthTx.filter(x => x.amount < 0).forEach(x => spentByCat[x.cat] = (spentByCat[x.cat] || 0) - x.amount);
  const moods = Object.values(S.moodHist || {}).filter(Boolean);
  return {
    xp: S.xp || 0, level: Math.floor((S.xp || 0) / 200) + 1,
    habitsDoneToday: done, habitsTotal: Object.keys(HABIT_TARGETS).length,
    habitCompletionPct: Math.round(done / Object.keys(HABIT_TARGETS).length * 100),
    consistencyPct: hist.length ? Math.round(hist.filter(v => v > 0).length / hist.length * 100) : 0,
    activeDays12w: hist.filter(v => v > 0).length,
    bestStreak: Math.max(0, ...Object.values(S.streaks || {})),
    streaks: S.streaks || {},
    goalsAvgPct: (S.goals || []).length
      ? Math.round(S.goals.reduce((a, g) => {
          const t = Number(g.target) || 0, c = Number(g.current) || 0;
          return a + (t > 0 ? Math.min(Math.max(c / t, 0), 1) : 0);
        }, 0) / S.goals.length * 100) : 0,
    goalsDone: (S.goals || []).filter(g => (Number(g.target) || 0) > 0 && (Number(g.current) || 0) >= Number(g.target)).length,
    booksFinished: (S.books || []).filter(b => (Number(b.total) || 0) > 0 && (Number(b.page) || 0) >= Number(b.total)).length,
    pagesRead: (S.books || []).reduce((a, b) => a + Math.max(0, Number(b.page) || 0), 0),
    spentThisMonth: monthTx.filter(x => x.amount < 0).reduce((a, x) => a - x.amount, 0),
    incomeThisMonth: monthTx.filter(x => x.amount > 0).reduce((a, x) => a + x.amount, 0),
    spentByCategory: spentByCat,
    budgetRemaining: (S.budget || 0)
      + monthTx.filter(x => x.amount > 0).reduce((a, x) => a + x.amount, 0)
      - monthTx.filter(x => x.amount < 0).reduce((a, x) => a - x.amount, 0),
    eventsThisWeek: (S.events || []).filter(e => inDays(e.date, 7)).length,
    eventsThisMonth: (S.events || []).filter(e => inDays(e.date, 30)).length,
    moodAvg: moods.length ? Math.round(moods.reduce((a, b) => a + b, 0) / moods.length * 10) / 10 : null,
    waterToday: habits.water || 0, sleepHours: S.sleepHours || null,
    notesCount: (S.notes || []).length, visionCount: (S.vision || []).length,
    generatedAt: new Date().toISOString(),
  };
}

/* ---------- http handler ---------- */
function send(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "", size = 0;
    req.on("data", c => { size += c.length;
      if (size > 2e6) { const e = new Error("payload too large"); e.code = 413; reject(e); req.destroy(); return; }
      data += c; });
    req.on("end", () => { try {
        const parsed = data ? JSON.parse(data) : {};
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          const e = new Error("JSON object body required"); e.code = 400; reject(e); return;
        }
        resolve(parsed);
      }
      catch { const e = new Error("invalid JSON body"); e.code = 400; reject(e); } });
    req.on("error", reject);
  });
}
async function handler(req, res) {
  const url = new URL(req.url, "http://localhost");
  const p = url.pathname.replace(/\/$/, "") || "/";
  if (process.env.CORS_ORIGIN) res.setHeader("Access-Control-Allow-Origin", process.env.CORS_ORIGIN);
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "GET,PUT,POST,DELETE,OPTIONS");
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
  try {
    if (p === "/api/health") return send(res, 200, { ok: true, app: "daybloom",
      db: process.env.DATABASE_URL ? "postgres" : "local-file", time: new Date().toISOString() });

    if (p === "/api/auth/guest" && req.method === "POST") {
      const { deviceId, name } = await readBody(req);
      if (!deviceId || String(deviceId).length < 8) return send(res, 400, { error: "deviceId required" });
      const cleanName = String(name || "").trim().slice(0, 80) || "Guest";
      const id = "guest_" + crypto.createHash("sha256").update(String(deviceId)).digest("hex").slice(0, 24);
      if (!(await store.getUser(id))) await store.putUser({ id, name: cleanName });
      return send(res, 200, { token: sign(id), user: { id, name: cleanName, guest: true } });
    }
    if (p === "/api/auth/register" && req.method === "POST") {
      const { email, password, name } = await readBody(req);
      const normEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
      if (!normEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normEmail)
          || typeof password !== "string" || password.length < 8)
        return send(res, 400, { error: "valid email + password (8+ chars) required" });
      if (await store.getUserByEmail(normEmail)) return send(res, 409, { error: "account already exists" });
      const cleanName = String(name || "").trim().slice(0, 80) || normEmail.split("@")[0];
      const id = "user_" + crypto.randomBytes(12).toString("hex");
      await store.putUser({ id, email: normEmail, name: cleanName, passHash: hashPass(password) });
      return send(res, 201, { token: sign(id), user: { id, email: normEmail, name: cleanName } });
    }
    if (p === "/api/auth/login" && req.method === "POST") {
      const { email, password } = await readBody(req);
      const normEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
      const u = normEmail && await store.getUserByEmail(normEmail);
      if (!u || !checkPass(typeof password === "string" ? password : "", u.passHash)) return send(res, 401, { error: "invalid credentials" });
      return send(res, 200, { token: sign(u.id), user: { id: u.id, email: u.email, name: u.name } });
    }

    const userId = verify((req.headers.authorization || "").replace(/^Bearer\s+/i, ""));
    if (!userId || !(await store.getUser(userId))) return send(res, 401, { error: "sign in required" });

    if (p === "/api/state" && req.method === "GET")
      return send(res, 200, { state: await store.getState(userId) });
    if (p === "/api/state" && req.method === "PUT") {
      const { state } = await readBody(req);
      if (!state || typeof state !== "object" || Array.isArray(state) || !state.habits || typeof state.habits !== "object")
        return send(res, 400, { error: "state object required" });
      await store.putState(userId, state);
      return send(res, 200, { ok: true, savedAt: new Date().toISOString() });
    }
    if (p === "/api/stats" && req.method === "GET")
      return send(res, 200, { stats: computeStats(await store.getState(userId)) });
    if (p === "/api/export" && req.method === "GET")
      return send(res, 200, { exportedAt: new Date().toISOString(), state: await store.getState(userId) });
    if (p === "/api/account" && req.method === "DELETE") {
      await store.deleteUser(userId); return send(res, 200, { ok: true, deleted: true });
    }
    return send(res, 404, { error: "not found", path: p });
  } catch (err) {
    if (err && err.code) return send(res, err.code, { error: err.message });
    console.error(err);
    return send(res, 500, { error: "server error" });
  }
}
module.exports = { handler, computeStats, sign, verify };
