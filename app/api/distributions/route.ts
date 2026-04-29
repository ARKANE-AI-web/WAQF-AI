import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import type { UserRole } from "@prisma/client";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { canDistribute, canViewWaqf } from "@/lib/rbac";

const schema = z.object({
  waqfId: z.string().min(1),
  beneficiaryId: z.string().min(1),
  amount: z.number().positive(),
  month: z.string().min(4),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: UserRole } | undefined;
  if (!user?.id || !user.role || !canViewWaqf(user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const distributions = await prisma.distribution.findMany({
    where:
      user.role === "SUPER_ADMIN" || user.role === "AUDITOR"
        ? {}
        : { waqf: { ownerId: user.id } },
    include: { waqf: true, beneficiary: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(distributions);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: UserRole } | undefined;
  if (!user?.id || !user.role || !canDistribute(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  if (user.role !== "SUPER_ADMIN") {
    const waqf = await prisma.waqf.findUnique({
      where: { id: parsed.data.waqfId },
      select: { ownerId: true },
    });
    if (!waqf || waqf.ownerId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const distribution = await prisma.distribution.create({
    data: {
      waqfId: parsed.data.waqfId,
      beneficiaryId: parsed.data.beneficiaryId,
      amount: parsed.data.amount,
      month: parsed.data.month,
    },
  });
  await writeAuditLog({
    action: "DISTRIBUTION_EXECUTE",
    entity: "Distribution",
    entityId: distribution.id,
    userId: user.id,
    waqfId: distribution.waqfId,
    details: `month=${distribution.month};amount=${distribution.amount}`,
  });

  return NextResponse.json(distribution, { status: 201 });
}
