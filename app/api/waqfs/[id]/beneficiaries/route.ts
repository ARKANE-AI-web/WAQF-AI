import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { canEditWaqf, canViewWaqf } from "@/lib/rbac";

const schema = z.object({
  name: z.string().min(2),
  sharePercent: z.number().min(0).max(100),
});

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined;
  if (!user?.id || !user.role || !canViewWaqf(user.role)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const waqf = await prisma.waqf.findUnique({ where: { id }, select: { ownerId: true } });
  if (!waqf) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if ((user.role === "NAZER" || user.role === "GOVERNMENT") && waqf.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const beneficiaries = await prisma.beneficiary.findMany({
    where: { waqfId: id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(beneficiaries);
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined;
  if (!user?.id || !user.role || !canEditWaqf(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const waqf = await prisma.waqf.findUnique({ where: { id }, select: { ownerId: true } });
  if (!waqf) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if ((user.role === "NAZER" || user.role === "GOVERNMENT") && waqf.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const beneficiary = await prisma.beneficiary.create({
    data: {
      ...parsed.data,
      waqfId: id,
    },
  });
  await writeAuditLog({
    action: "CREATE",
    entity: "Beneficiary",
    entityId: beneficiary.id,
    userId: user.id,
    waqfId: id,
    details: `${beneficiary.name}:${beneficiary.sharePercent}%`,
  });
  return NextResponse.json(beneficiary, { status: 201 });
}
