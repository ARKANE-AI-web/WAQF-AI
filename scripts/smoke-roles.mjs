/* eslint-disable no-console */
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const baseUrl = process.env.BASE_URL ?? "http://localhost:3000";
const password = "Passw0rd!2026";
const stamp = Date.now();
const prisma = new PrismaClient();

function parseSetCookie(headers) {
  const out = {};
  const raw = headers.get("set-cookie");
  if (!raw) return out;
  for (const chunk of raw.split(/,(?=[^;]+=[^;]+)/g)) {
    const first = chunk.split(";")[0];
    const idx = first.indexOf("=");
    if (idx > 0) out[first.slice(0, idx).trim()] = first.slice(idx + 1).trim();
  }
  return out;
}

class SessionClient {
  constructor() {
    this.cookies = {};
  }
  cookieHeader() {
    return Object.entries(this.cookies).map(([k, v]) => `${k}=${v}`).join("; ");
  }
  async fetch(path, init = {}) {
    const headers = new Headers(init.headers || {});
    if (Object.keys(this.cookies).length) headers.set("cookie", this.cookieHeader());
    const res = await fetch(`${baseUrl}${path}`, { ...init, headers, redirect: "manual" });
    Object.assign(this.cookies, parseSetCookie(res.headers));
    return res;
  }
}

async function registerUser(name, role) {
  const email = `${role.toLowerCase()}_${stamp}@qa.local`;
  const hash = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: { name, email, password: hash, role },
  });
  return { email };
}

async function login(email) {
  const client = new SessionClient();
  const csrfRes = await client.fetch("/api/auth/csrf");
  const csrfJson = await csrfRes.json();
  const form = new URLSearchParams({
    csrfToken: csrfJson.csrfToken,
    email,
    password,
    callbackUrl: `${baseUrl}/dashboard`,
    json: "true",
  });
  const loginRes = await client.fetch("/api/auth/callback/credentials?json=true", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  });
  if (loginRes.status >= 400) throw new Error(`login failed for ${email}: ${loginRes.status}`);
  return client;
}

async function assertStatus(name, res, expected) {
  if (res.status !== expected) {
    const body = await res.text();
    throw new Error(`${name} expected ${expected} got ${res.status}: ${body}`);
  }
}

async function run() {
  console.log("Creating users...");
  const superAdmin = await registerUser("Super Admin QA", "SUPER_ADMIN");
  const nazer = await registerUser("Nazer QA", "NAZER");
  const gov = await registerUser("Gov QA", "GOVERNMENT");
  const auditor = await registerUser("Auditor QA", "AUDITOR");

  console.log("Logging in users...");
  const cSuper = await login(superAdmin.email);
  const cNazer = await login(nazer.email);
  const cGov = await login(gov.email);
  const cAuditor = await login(auditor.email);

  console.log("Running RBAC checks...");
  await assertStatus("users as super", await cSuper.fetch("/api/users"), 200);
  await assertStatus("users as nazer", await cNazer.fetch("/api/users"), 403);

  const createNazer = await cNazer.fetch("/api/waqfs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: `وقف ناظر ${stamp}`, description: "qa" }),
  });
  await assertStatus("create waqf by nazer", createNazer, 201);
  const waqf = await createNazer.json();

  await assertStatus(
    "create waqf by auditor forbidden",
    await cAuditor.fetch("/api/waqfs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: `وقف مدقق ${stamp}` }),
    }),
    403,
  );

  await assertStatus("gov cannot read nazer waqf", await cGov.fetch(`/api/waqfs/${waqf.id}`), 403);
  await assertStatus("auditor can read specific waqf", await cAuditor.fetch(`/api/waqfs/${waqf.id}`), 200);

  await assertStatus("nazer create dist request", await cNazer.fetch("/api/distribution-requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ waqfId: waqf.id, month: "2026-04", note: "qa request" }),
  }), 201);

  const reqListRes = await cSuper.fetch("/api/distribution-requests?status=PENDING");
  await assertStatus("super list pending", reqListRes, 200);
  const reqList = await reqListRes.json();
  const req = reqList.items.find((x) => x.waqfId === waqf.id || x.waqf?.id === waqf.id);
  if (!req) throw new Error("distribution request not found");

  await assertStatus("super first approve", await cSuper.fetch(`/api/distribution-requests/${req.id}/approve`, { method: "PATCH" }), 200);
  await assertStatus("gov second approve", await cGov.fetch(`/api/distribution-requests/${req.id}/approve`, { method: "PATCH" }), 200);

  await assertStatus("secret subscription codes super", await cSuper.fetch("/api/subscription-codes"), 200);
  await assertStatus("secret subscription codes nazer forbidden", await cNazer.fetch("/api/subscription-codes"), 403);

  console.log("All smoke checks passed.");
}

run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
}).finally(async () => {
  await prisma.$disconnect();
});
