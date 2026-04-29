import Link from "next/link";
import { getServerSession } from "next-auth";
import { Plus } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canCreateWaqf } from "@/lib/rbac";
import { Button } from "@/components/ui/button";
import WaqfCard from "@/components/waqfs/WaqfCard";

export default async function WaqfsPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined)?.role ?? "NAZER";
  const userId = (session?.user as { id?: string } | undefined)?.id;
  const where = role === "SUPER_ADMIN" || role === "AUDITOR" ? {} : { ownerId: userId };
  const waqfs = await prisma.waqf.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { assets: true, beneficiaries: true } } },
  });
  const canCreate = canCreateWaqf(role);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-waqf-gold/20 bg-white p-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">إدارة الأوقاف</h1>
          <p className="text-sm text-muted">استعرض جميع الأوقاف وتابع حالتها والأصول المرتبطة بها.</p>
        </div>
        {canCreate ? (
          <Link href="/waqfs/new"><Button className="gap-2"><Plus className="h-4 w-4" /> وقف جديد</Button></Link>
        ) : null}
      </div>

      {waqfs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-waqf-gold/40 bg-white p-10 text-center">
          <h2 className="text-lg font-semibold text-text">لا توجد أوقاف حتى الآن</h2>
          <p className="mt-2 text-sm text-muted">ابدأ بإضافة أول وقف للبدء بإدارة الأصول والمستفيدين.</p>
          {canCreate ? (
            <Link href="/waqfs/new" className="mt-4 inline-block">
              <Button>إضافة وقف جديد</Button>
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {waqfs.map((w) => (
            <WaqfCard
              key={w.id}
              waqf={{
                id: w.id,
                name: w.name,
                description: w.description,
                assetsCount: w._count.assets,
                beneficiariesCount: w._count.beneficiaries,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}