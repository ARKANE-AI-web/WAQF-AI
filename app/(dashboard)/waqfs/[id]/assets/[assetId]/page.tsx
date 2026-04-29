import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canViewWaqf } from "@/lib/rbac";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export default async function AssetDetailsPage({ params }: { params: { assetId: string } }) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined;
  if (!user?.id || !user.role || !canViewWaqf(user.role)) notFound();

  const asset = await prisma.asset.findUnique({
    where: { id: params.assetId },
    include: { revenues: { orderBy: { createdAt: "desc" } }, waqf: { select: { ownerId: true } } },
  });

  if (!asset) notFound();
  if (user.role !== "SUPER_ADMIN" && user.role !== "AUDITOR" && asset.waqf.ownerId !== user.id) notFound();

  return (
    <div className="space-y-4">
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <Badge>{asset.type}</Badge>
          <span className="text-xs text-muted">ID: {asset.id.slice(0, 8)}</span>
        </div>
        <CardTitle>{asset.name}</CardTitle>
        <CardDescription className="mt-2">
          القيمة التقديرية: <span className="font-semibold text-text">{asset.value.toLocaleString()} ر.س</span>
        </CardDescription>
      </Card>

      <Card>
        <CardTitle className="mb-3">سجل العوائد</CardTitle>
        {asset.revenues.length === 0 ? (
          <p className="text-sm text-muted">لا يوجد سجل عوائد لهذا الأصل حاليًا.</p>
        ) : (
          <div className="space-y-2">
            {asset.revenues.map((revenue) => (
              <div key={revenue.id} className="rounded-xl border border-waqf-gold/20 px-3 py-2 text-sm">
                <p className="font-semibold text-text">{revenue.amount.toLocaleString()} ر.س</p>
                <p className="text-muted">الشهر: {revenue.month}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
