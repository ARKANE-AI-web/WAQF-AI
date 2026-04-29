import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hitRateLimit } from "@/lib/rate-limit";

const schema = z.object({
  code: z.string().min(6).max(64),
});

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = hitRateLimit(`redeem:${userId}:${ip}`, 20, 60_000);
  if (rl.limited) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const codeValue = parsed.data.code.trim().toUpperCase();
  const now = new Date();

  const result = await prisma.$transaction(async (tx) => {
    const code = await tx.subscriptionCode.findUnique({ where: { code: codeValue } });
    if (!code) return { error: "CODE_NOT_FOUND" as const };
    if (code.status === "DISABLED") return { error: "CODE_DISABLED" as const };
    if (code.status === "EXPIRED" || (code.expiresAt && code.expiresAt <= now)) {
      await tx.subscriptionCode.update({ where: { id: code.id }, data: { status: "EXPIRED" } });
      return { error: "CODE_EXPIRED" as const };
    }
    if (code.usedCount >= code.maxUses) {
      await tx.subscriptionCode.update({ where: { id: code.id }, data: { status: "USED" } });
      return { error: "CODE_MAXED" as const };
    }

    const nextUsed = code.usedCount + 1;
    const nextStatus = nextUsed >= code.maxUses ? "USED" : code.status;
    const updated = await tx.subscriptionCode.update({
      where: { id: code.id },
      data: {
        usedCount: nextUsed,
        status: nextStatus,
        usedById: userId,
        usedAt: now,
      },
      select: { code: true, plan: true, status: true, usedCount: true, maxUses: true },
    });
    return { data: updated };
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, subscription: result.data });
}
