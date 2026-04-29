import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canViewWaqf } from "@/lib/rbac";

export async function GET() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined;
  if (!user?.id || !user.role || !canViewWaqf(user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const isGlobalScope = user.role === "SUPER_ADMIN" || user.role === "AUDITOR";
  const waqfWhere = isGlobalScope ? {} : { ownerId: user.id };

  const [waqfs, assets, beneficiaries, distributions] = await Promise.all([
    prisma.waqf.count({ where: waqfWhere }),
    prisma.asset.count({ where: { waqf: waqfWhere } }),
    prisma.beneficiary.count({ where: { waqf: waqfWhere } }),
    prisma.distribution.aggregate({
      where: { waqf: waqfWhere },
      _sum: { amount: true },
    }),
  ]);

  return NextResponse.json({
    waqfs,
    assets,
    beneficiaries,
    totalDistributions: distributions._sum.amount ?? 0,
  });
}
