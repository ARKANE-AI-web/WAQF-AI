import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { format } from "date-fns";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canDistribute } from "@/lib/rbac";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined;
  if (!user?.id || !user.role || !canDistribute(user.role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const waqf = await prisma.waqf.findUnique({
    where: { id: params.id },
    include: { beneficiaries: true, revenues: true },
  });
  if (!waqf) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (user.role === "NAZER" && waqf.ownerId !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const total = waqf.revenues.reduce((a, r) => a + r.amount, 0);
  const month = format(new Date(), "yyyy-MM");
  const data = waqf.beneficiaries.map((b) => ({
    waqfId: waqf.id,
    beneficiaryId: b.id,
    amount: (total * b.sharePercent) / 100,
    month,
  }));

  if (data.length) await prisma.distribution.createMany({ data });
  return NextResponse.json({ distributed: data.length });
}
