"use strict";
const { test, before, after } = require("node:test");
const assert = require("node:assert");
const server = require("../backend/server");

let base, token;
before(async () => { await new Promise(r => server.listen(0, r));
  base = `http://127.0.0.1:${server.address().port}`; });
after(() => server.close());

const call = async (path, opts = {}) => {
  const r = await fetch(base + path, { ...opts,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) } });
  return { status: r.status, body: await r.json() };
};

test("health", async () => {
  const { status, body } = await call("/api/health");
  assert.equal(status, 200); assert.equal(body.ok, true);
});
test("guest auth + state round-trip + stats", async () => {
  const auth = await call("/api/auth/guest", { method: "POST",
    body: JSON.stringify({ deviceId: "test-device-123", name: "Tester" }) });
  assert.equal(auth.status, 200); token = auth.body.token; assert.ok(token);
  const state = { name: "Tester", xp: 450, habits: { water: 8, gym: 45, sleep: 8, meditation: 10,
      read: 20, deepwork: 120, skincareAM: 1, skincarePM: 0 },
    streaks: { water: 9 }, history: { "2026-12-22": 2, "2026-12-21": 1 },
    goals: [{ current: 5, target: 10 }], books: [{ page: 100, total: 100 }],
    tx: [{ label: "Groceries", cat: "Food & Drink", amount: -500, date: "2026-12-23" }],
    budget: 10000, events: [], notes: [], vision: [], moodHist: { "2026-12-22": 4 } };
  assert.equal((await call("/api/state", { method: "PUT", body: JSON.stringify({ state }) })).status, 200);
  const got = await call("/api/state");
  assert.equal(got.body.state.xp, 450);
  const stats = (await call("/api/stats")).body.stats;
  assert.equal(stats.habitsDoneToday, 7);
  assert.equal(stats.level, 3);
  assert.equal(stats.consistencyPct, 100);
  assert.equal(stats.budgetRemaining, 9500);
  assert.equal(stats.booksFinished, 1);
});
test("unauthenticated state is rejected", async () => {
  const saved = token; token = "";
  assert.equal((await call("/api/state")).status, 401);
  token = saved;
});
test("frontend is served", async () => {
  const r = await fetch(base + "/");
  assert.equal(r.status, 200);
  assert.match(await r.text(), /DayBloom/);
});
test("non-object JSON body rejected with 400 (not 500)", async () => {
  const loginNull = await fetch(base + "/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: "null"
  });
  assert.equal(loginNull.status, 400);
  const stateNull = await fetch(base + "/api/state", {
    method: "PUT", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: "null"
  });
  assert.equal(stateNull.status, 400);
});
test("case-insensitive email duplicate register & login + stats edge guards", async () => {
  const em = `ci-test-${Date.now()}@example.test`;
  const r1 = await call("/api/auth/register", { method: "POST",
    body: JSON.stringify({ email: em, password: "Password!123", name: "CI Tester" }) });
  assert.equal(r1.status, 201);
  const r2 = await call("/api/auth/register", { method: "POST",
    body: JSON.stringify({ email: em.toUpperCase(), password: "Password!123", name: "Dup" }) });
  assert.equal(r2.status, 409);
  const l1 = await call("/api/auth/login", { method: "POST",
    body: JSON.stringify({ email: em.toUpperCase(), password: "Password!123" }) });
  assert.equal(l1.status, 200);
  // Seed edge-case goal (target=0) and book (missing page, total=0)
  const edgeState = {
    habits: {},
    goals: [{ current: 0, target: 0 }, { current: 5, target: 5 }],
    books: [{ total: 0 }, { page: 50, total: 100 }],
  };
  await fetch(base + "/api/state", {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + r1.body.token },
    body: JSON.stringify({ state: edgeState }),
  });
  const stRes = await fetch(base + "/api/stats", {
    headers: { Authorization: "Bearer " + r1.body.token },
  });
  const st = (await stRes.json()).stats;
  assert.equal(st.goalsDone, 1);
  assert.equal(st.pagesRead, 50);
  assert.equal(st.booksFinished, 0);
  await fetch(base + "/api/account", {
    method: "DELETE", headers: { Authorization: "Bearer " + r1.body.token },
  });
});
