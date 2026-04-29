import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import type { UserRole } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { canApproveDistribution, canRequestDistribution, canViewWaqf } from "@/lib/rbac";

const createSchema = z.object({
  waqfId: z.string().min(1),
  month: z.string().min(7),
  note: z.string().max(500).optional(),
});

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: UserRole } | undefined;
  if (!user?.id || !user.role || !canViewWaqf(user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  const month = url.searchParams.get("month");
  const waqfId = url.searchParams.get("waqfId");

  const where: {
    waqf?: { ownerId?: string; id?: string };
    status?: "PENDING" | "IN_REVIEW" | "APPROVED" | "REJECTED";
    month?: string;
  } = user.role === "SUPER_ADMIN" || user.role === "AUDITOR" ? {} : { waqf: { ownerId: user.id } };

  if (waqfId) where.waqf = { ...(where.waqf ?? {}), id: waqfId };
  if (month) where.month = month;
  if (status === "PENDING" || status === "IN_REVIEW" || status === "APPROVED" || status === "REJECTED") {
    where.status = status;
  }

  const items = await prisma.distributionRequest.findMany({
    where,
    include: {
      waqf: { select: { id: true, name: true, ownerId: true } },
      requestedBy: { select: { id: true, name: true, email: true } },
      approvedBy: { select: { id: true, name: true, email: true } },
      approvals: {
        select: {
          id: true,
          decision: true,
          note: true,
          createdAt: true,
          approver: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    canApprove: canApproveDistribution(user.role),
    canRequest: canRequestDistribution(user.role),
    items,
  });
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: UserRole } | undefined;
  if (!user?.id || !user.role || !canRequestDistribution(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = createSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const waqf = await prisma.waqf.findUnique({
    where: { id: parsed.data.waqfId },
    select: { id: true, ownerId: true },
  });
  if (!waqf) return NextResponse.json({ error: "Waqf not found" }, { status: 404 });
  if (user.role !== "SUPER_ADMIN" && waqf.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const exists = await prisma.distributionRequest.findFirst({
    where: { waqfId: parsed.data.waqfId, month: parsed.data.month, status: { in: ["PENDING", "IN_REVIEW"] } },
    select: { id: true },
  });
  if (exists) {
    return NextResponse.json({ error: "يوجد طلب توزيع معلق لنفس الوقف والشهر" }, { status: 409 });
  }

  const created = await prisma.distributionRequest.create({
    data: {
      waqfId: parsed.data.waqfId,
      month: parsed.data.month,
      note: parsed.data.note,
      requestedById: user.id,
    },
  });

  await writeAuditLog({
    action: "DISTRIBUTION_REQUEST",
    entity: "DistributionRequest",
    entityId: created.id,
    userId: user.id,
    waqfId: created.waqfId,
    details: `month=${created.month}`,
  });

  return NextResponse.json(created, { status: 201 });
}
