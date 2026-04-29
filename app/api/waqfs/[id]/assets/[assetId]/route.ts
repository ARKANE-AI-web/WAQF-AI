import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { UserRole } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { canEditWaqf, canViewWaqf } from "@/lib/rbac";

async function getUserContext() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: UserRole } | undefined;
  return user;
}

export async function GET(_: Request, { params }: { params: { assetId: string } }) {
  const user = await getUserContext();
  if (!user?.id || !user.role || !canViewWaqf(user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const asset = await prisma.asset.findUnique({
    where: { id: params.assetId },
    include: { revenues: true, waqf: { select: { ownerId: true } } },
  });
  if (!asset) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (user.role !== "SUPER_ADMIN" && user.role !== "AUDITOR" && asset.waqf.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json(asset);
}

export async function DELETE(_: Request, { params }: { params: { assetId: string } }) {
  const user = await getUserContext();
  if (!user?.id || !user.role || !canEditWaqf(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const asset = await prisma.asset.findUnique({
    where: { id: params.assetId },
    include: { waqf: { select: { ownerId: true } } },
  });
  if (!asset) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (user.role !== "SUPER_ADMIN" && asset.waqf.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.asset.delete({ where: { id: params.assetId } });
  await writeAuditLog({
    action: "DELETE",
    entity: "Asset",
    entityId: params.assetId,
    userId: user.id,
    waqfId: asset.waqfId,
    details: asset.name,
  });
  return NextResponse.json({ ok: true });
}
