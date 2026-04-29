import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { format } from "date-fns";
import type { UserRole } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { hitRateLimit } from "@/lib/rate-limit";
import { canApproveDistribution } from "@/lib/rbac";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: UserRole } | undefined;
  if (!user?.id || !user.role || !canApproveDistribution(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const approverId = user.id;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = hitRateLimit(`approve:${approverId}:${ip}`, 30, 60_000);
  if (rl.limited) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const requestRow = await prisma.distributionRequest.findUnique({
    where: { id: params.id },
    include: { waqf: { include: { beneficiaries: true, revenues: true } } },
  });
  if (!requestRow) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (requestRow.requestedById === user.id) {
    return NextResponse.json({ error: "لا يمكن اعتماد طلبك الشخصي" }, { status: 403 });
  }
  const alreadyApproved = await prisma.distributionRequestApproval.findFirst({
    where: { requestId: requestRow.id, approverId: user.id, decision: "APPROVE" },
    select: { id: true },
  });
  if (alreadyApproved) {
    return NextResponse.json({ error: "تم تسجيل اعتمادك مسبقًا" }, { status: 409 });
  }
  if (requestRow.status !== "PENDING" && requestRow.status !== "IN_REVIEW") {
    return NextResponse.json({ error: "الطلب ليس في حالة انتظار" }, { status: 409 });
  }

  const nextApprovalsCount = requestRow.approvalsCount + 1;
  const needsAnotherApproval = nextApprovalsCount < requestRow.requiredApprovals;
  const month = requestRow.month || format(new Date(), "yyyy-MM");

  await prisma.$transaction(async (tx) => {
    if (needsAnotherApproval) {
      await tx.distributionRequest.update({
        where: { id: requestRow.id },
        data: {
          status: "IN_REVIEW",
          approvalsCount: nextApprovalsCount,
          approvedById: user.id,
        },
      });
      await tx.distributionRequestApproval.create({
        data: {
          requestId: requestRow.id,
          approverId,
          decision: "APPROVE",
          note: "الموافقة الأولى",
        },
      });
      return;
    }

    const total = requestRow.waqf.revenues.reduce((a, r) => a + r.amount, 0);
    const data = requestRow.waqf.beneficiaries.map((b) => ({
      waqfId: requestRow.waqf.id,
      beneficiaryId: b.id,
      amount: (total * b.sharePercent) / 100,
      month,
      requestId: requestRow.id,
    }));

    if (data.length) await tx.distribution.createMany({ data });
    await tx.distributionRequest.update({
      where: { id: requestRow.id },
      data: { status: "APPROVED", approvalsCount: nextApprovalsCount, approvedById: user.id },
    });
    await tx.distributionRequestApproval.create({
      data: {
        requestId: requestRow.id,
        approverId,
        decision: "APPROVE",
        note: "موافقة نهائية وتنفيذ",
      },
    });
  });

  await writeAuditLog({
    action: "DISTRIBUTION_APPROVE",
    entity: "DistributionRequest",
    entityId: requestRow.id,
    userId: user.id,
    waqfId: requestRow.waqfId,
    details: `approvals=${nextApprovalsCount}/${requestRow.requiredApprovals}`,
  });
  if (!needsAnotherApproval) {
    const generated = requestRow.waqf.beneficiaries.length;
    await writeAuditLog({
      action: "DISTRIBUTION_EXECUTE",
      entity: "Distribution",
      entityId: requestRow.id,
      userId: user.id,
      waqfId: requestRow.waqfId,
      details: `month=${month};rows=${generated}`,
    });
    return NextResponse.json({ ok: true, generated, status: "APPROVED" });
  }

  return NextResponse.json({ ok: true, generated: 0, status: "IN_REVIEW" });
}
