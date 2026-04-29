import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import type { UserRole } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { hitRateLimit } from "@/lib/rate-limit";
import { canApproveDistribution } from "@/lib/rbac";

const schema = z.object({
  note: z.string().min(2).max(500),
});

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: UserRole } | undefined;
  if (!user?.id || !user.role || !canApproveDistribution(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const approverId = user.id;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = hitRateLimit(`reject:${approverId}:${ip}`, 30, 60_000);
  if (rl.limited) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const requestRow = await prisma.distributionRequest.findUnique({
    where: { id: params.id },
    select: { id: true, waqfId: true, status: true },
  });
  if (!requestRow) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const alreadyRejected = await prisma.distributionRequestApproval.findFirst({
    where: { requestId: requestRow.id, approverId: user.id, decision: "REJECT" },
    select: { id: true },
  });
  if (alreadyRejected) {
    return NextResponse.json({ error: "تم تسجيل رفضك مسبقًا" }, { status: 409 });
  }
  if (requestRow.status !== "PENDING" && requestRow.status !== "IN_REVIEW") {
    return NextResponse.json({ error: "الطلب ليس في حالة انتظار" }, { status: 409 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const req = await tx.distributionRequest.update({
      where: { id: requestRow.id },
      data: {
        status: "REJECTED",
        approvedById: user.id,
        note: parsed.data.note,
      },
    });
    await tx.distributionRequestApproval.create({
      data: {
        requestId: requestRow.id,
        approverId,
        decision: "REJECT",
        note: parsed.data.note,
      },
    });
    return req;
  });

  await writeAuditLog({
    action: "DISTRIBUTION_REJECT",
    entity: "DistributionRequest",
    entityId: updated.id,
    userId: user.id,
    waqfId: updated.waqfId,
    details: parsed.data.note,
  });

  return NextResponse.json(updated);
}
