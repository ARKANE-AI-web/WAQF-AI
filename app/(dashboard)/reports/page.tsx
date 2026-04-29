import { CalendarRange, Download } from "lucide-react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { canEditWaqf } from "@/lib/rbac";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import ReportsCharts from "@/components/reports/ReportsCharts";

type RevenuePoint = { month: string; revenue: number };
type WaqfTypePoint = { name: string; value: number; color: string };
type Activity = { id: string; operation: string; waqf: string; value: string; date: string; status: string };

const revenueData: RevenuePoint[] = [
  { month: "يناير", revenue: 120000 },
  { month: "فبراير", revenue: 132000 },
  { month: "مارس", revenue: 141000 },
  { month: "أبريل", revenue: 139000 },
  { month: "مايو", revenue: 155000 },
  { month: "يونيو", revenue: 169000 },
  { month: "يوليو", revenue: 172000 },
  { month: "أغسطس", revenue: 180000 },
  { month: "سبتمبر", revenue: 194000 },
  { month: "أكتوبر", revenue: 203000 },
  { month: "نوفمبر", revenue: 215000 },
  { month: "ديسمبر", revenue: 228000 },
];

const waqfTypeData: WaqfTypePoint[] = [
  { name: "عقاري", value: 42, color: "#1A2F24" },
  { name: "تعليمي", value: 24, color: "#2A4A3B" },
  { name: "صحي", value: 19, color: "#CBA052" },
  { name: "خيري", value: 15, color: "#D9BF8A" },
];

const activities: Activity[] = [
  { id: "TX-2201", operation: "توزيع عوائد", waqf: "وقف النور", value: "34,500 ر.س", date: "12-04-2026", status: "مكتمل" },
  { id: "TX-2198", operation: "إضافة أصل", waqf: "وقف الرحمة", value: "120,000 ر.س", date: "10-04-2026", status: "مراجعة" },
  { id: "TX-2187", operation: "تحصيل إيراد", waqf: "وقف البر", value: "18,250 ر.س", date: "08-04-2026", status: "مكتمل" },
  { id: "TX-2183", operation: "تحديث مستفيد", waqf: "وقف الإحسان", value: "-", date: "07-04-2026", status: "مكتمل" },
];

const kpis = [
  { title: "إجمالي الأوقاف", value: "148", hint: "+12% مقارنة بالشهر الماضي" },
  { title: "العوائد السنوية", value: "2.14 مليون ر.س", hint: "+8.4% نمو سنوي" },
  { title: "المستفيدون", value: "3,260", hint: "+4.1% خلال 30 يوم" },
  { title: "المشاريع النشطة", value: "37", hint: "5 مشاريع دخلت مرحلة التنفيذ" },
];

export default async function ReportsPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined)?.role ?? "NAZER";
  const canExport = canEditWaqf(role);

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 rounded-2xl border border-waqf-gold/20 bg-white p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text">التقارير</h1>
          <p className="text-sm text-muted">لوحة تحليل الأداء والعوائد للأوقاف خلال آخر 12 شهر</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="gap-2">
            <CalendarRange className="h-4 w-4" />
            آخر 12 شهر
          </Button>
          {canExport ? (
            <div className="flex gap-2">
              <Link href="/api/reports/export?format=pdf">
                <Button className="gap-2">
                  <Download className="h-4 w-4" />
                  تصدير PDF
                </Button>
              </Link>
              <Link href="/api/reports/export?format=csv">
                <Button variant="outline" className="gap-2">
                  <Download className="h-4 w-4" />
                  تصدير Excel (CSV)
                </Button>
              </Link>
            </div>
          ) : (
            <Button className="gap-2" disabled title="حسابك بصلاحية قراءة فقط">
              <Download className="h-4 w-4" />
              تصدير PDF / Excel
            </Button>
          )}
        </div>
      </section>
      {!canExport ? (
        <div className="rounded-xl border border-waqf-gold/30 bg-waqf-sand px-4 py-3 text-sm text-waqf-green">
          وضع القراءة فقط: يمكنك استعراض التقارير دون تنفيذ إجراءات تصدير أو تعديل.
        </div>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((item) => (
          <Card key={item.title} className="transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
            <CardDescription>{item.title}</CardDescription>
            <CardTitle className="mt-2 text-2xl">{item.value}</CardTitle>
            <p className="mt-2 text-xs text-waqf-gold">{item.hint}</p>
          </Card>
        ))}
      </section>

      <ReportsCharts revenueData={revenueData} waqfTypeData={waqfTypeData} />

      <Card>
        <CardTitle>النشاطات الأخيرة</CardTitle>
        <CardDescription className="mb-4">آخر العمليات والحركات المسجلة في النظام</CardDescription>
        <div className="overflow-x-auto">
          <Table>
            <THead>
              <TR>
                <TH>رقم العملية</TH>
                <TH>العملية</TH>
                <TH>الوقف</TH>
                <TH>القيمة</TH>
                <TH>التاريخ</TH>
                <TH>الحالة</TH>
              </TR>
            </THead>
            <TBody>
              {activities.map((activity) => (
                <TR key={activity.id}>
                  <TD className="font-semibold text-text">{activity.id}</TD>
                  <TD>{activity.operation}</TD>
                  <TD>{activity.waqf}</TD>
                  <TD>{activity.value}</TD>
                  <TD>{activity.date}</TD>
                  <TD>
                    <span className="rounded-lg bg-waqf-sand px-2 py-1 text-xs font-semibold text-waqf-green">{activity.status}</span>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}