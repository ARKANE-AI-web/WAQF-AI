import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { canEditWaqf, canViewWaqf } from "@/lib/rbac";

const updateSchema = z.object({
  title: z.string().min(2).optional(),
  description: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
});

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined;
  if (!user?.id || !user.role || !canViewWaqf(user.role)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const waqf = await prisma.waqf.findUnique({
    where: { id },
    include: { assets: true, beneficiaries: true, distributions: true },
  });
  if (!waqf) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if ((user.role === "NAZER" || user.role === "GOVERNMENT") && waqf.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return NextResponse.json(waqf);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined;
  if (!user?.id || !user.role || !canEditWaqf(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const existing = await prisma.waqf.findUnique({ where: { id }, select: { ownerId: true } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if ((user.role === "NAZER" || user.role === "GOVERNMENT") && existing.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const waqf = await prisma.waqf.update({
    where: { id },
    data: parsed.data,
  });
  await writeAuditLog({
    action: "UPDATE",
    entity: "Waqf",
    entityId: id,
    userId: user.id,
    waqfId: id,
    details: JSON.stringify(parsed.data),
  });
  return NextResponse.json(waqf);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined;
  if (!user?.id || !user.role || !canEditWaqf(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const existing = await prisma.waqf.findUnique({ where: { id }, select: { ownerId: true } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if ((user.role === "NAZER" || user.role === "GOVERNMENT") && existing.ownerId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.waqf.delete({ where: { id } });
  await writeAuditLog({
    action: "DELETE",
    entity: "Waqf",
    entityId: id,
    userId: user.id,
    waqfId: id,
  });
  return NextResponse.json({ ok: true });
}
