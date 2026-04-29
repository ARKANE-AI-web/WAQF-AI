import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { UserRole } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canViewWaqf } from "@/lib/rbac";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: UserRole } | undefined;
  if (!user?.id || !user.role || !canViewWaqf(user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const waqf = await prisma.waqf.findUnique({
    where: { id: params.id },
    select: { ownerId: true },
  });
  if (!waqf) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (user.role !== "SUPER_ADMIN" && user.role !== "AUDITOR" && waqf.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const items = await prisma.distribution.findMany({
    where: { waqfId: params.id },
    include: { beneficiary: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(items);
}
