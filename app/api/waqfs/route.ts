import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { canCreateWaqf, canViewWaqf } from "@/lib/rbac";
const s = z.object({ name: z.string().min(2), description: z.string().optional() });

export async function GET() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined;
  if (!user?.id || !user.role || !canViewWaqf(user.role)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const where = user.role === "SUPER_ADMIN" || user.role === "AUDITOR" ? {} : { ownerId: user.id };
  return NextResponse.json(await prisma.waqf.findMany({ where, include: { assets: true, beneficiaries: true } }));
}
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined;
  const userId = user?.id;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!user?.role || !canCreateWaqf(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = s.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const waqf = await prisma.waqf.create({ data: { ...parsed.data, ownerId: userId } });
  await writeAuditLog({
    action: "CREATE",
    entity: "Waqf",
    entityId: waqf.id,
    userId,
    waqfId: waqf.id,
    details: waqf.name,
  });
  return NextResponse.json(waqf, { status: 201 });
}
