import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import type { SubscriptionPlan, UserRole } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hitRateLimit } from "@/lib/rate-limit";

function canManage(role?: UserRole) {
  return role === "SUPER_ADMIN";
}

function generateCode() {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  const date = new Date();
  const y = date.getFullYear().toString().slice(-2);
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `ARK-${y}${m}-${rand}`;
}

const createSchema = z.object({
  count: z.number().int().min(1).max(100),
  plan: z.enum(["STARTER", "PRO", "ENTERPRISE"]),
  expiresAt: z.string().datetime().optional(),
  maxUses: z.number().int().min(1).max(100).default(1),
  note: z.string().max(300).optional(),
});

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { role?: UserRole } | undefined;
  if (!canManage(user?.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const url = new URL(request.url);
  const plan = url.searchParams.get("plan");
  const status = url.searchParams.get("status");

  const items = await prisma.subscriptionCode.findMany({
    where: {
      ...(plan === "STARTER" || plan === "PRO" || plan === "ENTERPRISE" ? { plan: plan as SubscriptionPlan } : {}),
      ...(status === "ACTIVE" || status === "USED" || status === "EXPIRED" || status === "DISABLED" ? { status } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 500,
  });

  return NextResponse.json(items);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { role?: UserRole } | undefined;
  if (!canManage(user?.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = hitRateLimit(`subscription-codes:${ip}`, 20, 60_000);
  if (rl.limited) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const parsed = createSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const toCreate = Array.from({ length: parsed.data.count }, () => ({
    code: generateCode(),
    plan: parsed.data.plan,
    expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
    maxUses: parsed.data.maxUses,
    note: parsed.data.note,
  }));

  await prisma.subscriptionCode.createMany({ data: toCreate });
  return NextResponse.json({ ok: true, count: toCreate.length });
}
