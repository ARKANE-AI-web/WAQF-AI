import Link from "next/link";
import { getServerSession } from "next-auth";
import { AlertCircle, ArrowLeft, BarChart3, PlusCircle } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canCreateWaqf } from "@/lib/rbac";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined)?.role ?? "NAZER";
  const userId = (session?.user as { id?: string } | undefined)?.id;
  const canCreate = canCreateWaqf(role);
  const scopedWhere = role === "SUPER_ADMIN" || role === "AUDITOR" ? {} : { ownerId: userId };
  const slaThresholdDate = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
  const [waqfsCount, assetsCount, beneficiariesCount, recentWaqfs, auditSummary, pendingRequests, inReviewRequests, overdueRequests] = await Promise.all([
    prisma.waqf.count({ where: scopedWhere }),
    prisma.asset.count({ where: { waqf: scopedWhere } }),
    prisma.beneficiary.count({ where: { waqf: scopedWhere } }),
    prisma.waqf.findMany({ where: scopedWhere, take: 4, orderBy: { createdAt: "desc" } }),
    prisma.auditLog.groupBy({
      by: ["action"],
      where: role === "SUPER_ADMIN" ? {} : { userId },
      _count: { action: true },
      orderBy: { _count: { action: "desc" } },
      take: 4,
    }),
    prisma.distributionRequest.count({
      where: {
        status: "PENDING",
        ...(role === "SUPER_ADMIN" ? {} : { waqf: { ownerId: userId } }),
      },
    }),
    prisma.distributionRequest.count({
      where: {
        status: "IN_REVIEW",
        ...(role === "SUPER_ADMIN" ? {} : { waqf: { ownerId: userId } }),
      },
    }),
    prisma.distributionRequest.count({
      where: {
        status: { in: ["PENDING", "IN_REVIEW"] },
        createdAt: { lt: slaThresholdDate },
        ...(role === "SUPER_ADMIN" ? {} : { waqf: { ownerId: userId } }),
      },
    }),
  ]);
  const openRequests = pendingRequests + inReviewRequests;
  const complianceScore = openRequests === 0 ? 100 : Math.max(0, Math.round(((openRequests - overdueRequests) / openRequests) * 100));

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-waqf-gold/25 bg-white p-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">مرحبًا بك في لوحة التحكم</h1>
          <p className="text-sm text-muted">تابع أداء الأوقاف وأدر العمليات اليومية بكفاءة عالية.</p>
        </div>
        <div className="flex gap-2">
          {canCreate ? (
            <Link href="/waqfs/new"><Button className="gap-2"><PlusCircle className="h-4 w-4" /> إنشاء وقف</Button></Link>
          ) : null}
          <Link href="/reports"><Button variant="outline" className="gap-2"><BarChart3 className="h-4 w-4" /> عرض التقارير</Button></Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card><CardDescription>إجمالي الأوقاف</CardDescription><CardTitle className="mt-2 text-3xl">{waqfsCount}</CardTitle></Card>
        <Card><CardDescription>إجمالي الأصول</CardDescription><CardTitle className="mt-2 text-3xl">{assetsCount}</CardTitle></Card>
        <Card><CardDescription>إجمالي المستفيدين</CardDescription><CardTitle className="mt-2 text-3xl">{beneficiariesCount}</CardTitle></Card>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardDescription>طلبات توزيع بانتظار المراجعة</CardDescription>
          <CardTitle className="mt-2 text-3xl">{pendingRequests}</CardTitle>
        </Card>
        <Card>
          <CardDescription>طلبات توزيع قيد المراجعة</CardDescription>
          <CardTitle className="mt-2 text-3xl">{inReviewRequests}</CardTitle>
        </Card>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardDescription>مؤشر الامتثال التشغيلي (SLA)</CardDescription>
          <CardTitle className="mt-2 text-3xl">{complianceScore}%</CardTitle>
          <p className="mt-2 text-xs text-muted">يُحتسب بناءً على نسبة الطلبات المفتوحة غير المتأخرة.</p>
        </Card>
        <Card>
          <CardDescription>طلبات متأخرة عن SLA</CardDescription>
          <CardTitle className="mt-2 text-3xl">{overdueRequests}</CardTitle>
          <p className="mt-2 text-xs text-muted">أي طلب مفتوح يتجاوز 3 أيام يظهر كطلب متأخر.</p>
        </Card>
      </section>

      {pendingRequests > 0 && role === "SUPER_ADMIN" ? (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            <p className="text-sm font-semibold">لديك طلبات توزيع بحاجة لاعتمادك الآن.</p>
            <Link href="/distributions" className="text-sm underline">انتقال لصفحة الطلبات</Link>
          </div>
        </section>
      ) : null}

      <section className="rounded-2xl border border-waqf-gold/20 bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text">آخر الأوقاف المضافة</h2>
          <Link href="/waqfs" className="inline-flex items-center gap-1 text-sm text-waqf-gold transition-all duration-300 hover:gap-2">عرض الكل <ArrowLeft className="h-4 w-4" /></Link>
        </div>
        <div className="space-y-2">
          {recentWaqfs.map((waqf) => (
            <Link key={waqf.id} href={`/waqfs/${waqf.id}`} className="block rounded-xl border px-4 py-3 text-sm transition-all duration-300 hover:bg-primary-soft/40">
              <p className="font-semibold text-text">{waqf.name}</p>
              <p className="text-muted">{waqf.description ?? "لا يوجد وصف"}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-waqf-gold/20 bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text">ملخص سجل التدقيق</h2>
          {role === "SUPER_ADMIN" ? (
            <Link href="/audit-logs" className="text-sm text-waqf-gold transition-all duration-300 hover:opacity-80">عرض السجل الكامل</Link>
          ) : null}
        </div>
        {auditSummary.length === 0 ? (
          <p className="text-sm text-muted">لا توجد أحداث تدقيق بعد.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {auditSummary.map((item) => (
              <div key={item.action} className="rounded-xl border border-waqf-gold/20 p-3">
                <p className="text-xs text-muted">{item.action}</p>
                <p className="mt-1 text-xl font-bold text-text">{item._count.action}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
