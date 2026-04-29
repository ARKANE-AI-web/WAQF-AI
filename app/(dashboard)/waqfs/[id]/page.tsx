import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound } from "next/navigation";
import { HandCoins, UserPlus2, Wallet } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canEditWaqf } from "@/lib/rbac";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export default async function WaqfDetailsPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined)?.role ?? "NAZER";
  const userId = (session?.user as { id?: string } | undefined)?.id;

  const waqf = await prisma.waqf.findUnique({
    where: { id: params.id },
    include: { assets: true, beneficiaries: true },
  });

  if (!waqf) notFound();
  const canEdit = canEditWaqf(role) && (role === "SUPER_ADMIN" || waqf.ownerId === userId);

  return (
    <div className="space-y-6">
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <Badge>وقف نشط</Badge>
          {canEdit ? (
            <div className="flex gap-2">
              <Link href={`/waqfs/${waqf.id}/assets/new`}><Button variant="outline" className="gap-2"><Wallet className="h-4 w-4" /> إضافة أصل</Button></Link>
              <Link href={`/waqfs/${waqf.id}/beneficiaries/new`}><Button className="gap-2"><UserPlus2 className="h-4 w-4" /> إضافة مستفيد</Button></Link>
              <Link href={`/distributions?waqfId=${waqf.id}`}><Button variant="outline" className="gap-2"><HandCoins className="h-4 w-4" /> طلب توزيع</Button></Link>
            </div>
          ) : null}
        </div>
        <CardTitle>{waqf.name}</CardTitle>
        <CardDescription className="mt-2">{waqf.description ?? "لا يوجد وصف لهذا الوقف"}</CardDescription>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardTitle className="mb-3">الأصول ({waqf.assets.length})</CardTitle>
          {waqf.assets.length === 0 ? (
            <p className="text-sm text-muted">لا توجد أصول مضافة لهذا الوقف حتى الآن.</p>
          ) : (
            <div className="space-y-2">
              {waqf.assets.map((a) => (
                <Link key={a.id} href={`/waqfs/${waqf.id}/assets/${a.id}`} className="block rounded-xl border border-waqf-gold/20 px-3 py-2 text-sm transition-all duration-300 hover:bg-waqf-sand">
                  <p className="font-semibold text-text">{a.name}</p>
                  <p className="text-muted">{a.type} - {a.value.toLocaleString()} ر.س</p>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <CardTitle className="mb-3">المستفيدون ({waqf.beneficiaries.length})</CardTitle>
          {waqf.beneficiaries.length === 0 ? (
            <p className="text-sm text-muted">لا يوجد مستفيدون مضافون لهذا الوقف حتى الآن.</p>
          ) : (
            <div className="space-y-2">
              {waqf.beneficiaries.map((b) => (
                <div key={b.id} className="rounded-xl border border-waqf-gold/20 px-3 py-2 text-sm">
                  <p className="font-semibold text-text">{b.name}</p>
                  <p className="text-muted">نسبة الاستحقاق: {b.sharePercent}%</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}