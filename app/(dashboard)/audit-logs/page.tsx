import { getServerSession } from "next-auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { canManageUsers } from "@/lib/rbac";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";

export default async function AuditLogsPage({
  searchParams,
}: {
  searchParams?: { action?: string; userId?: string; from?: string; to?: string };
}) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined;
  if (!user?.role || !canManageUsers(user.role)) redirect("/dashboard");

  const logs = await prisma.auditLog.findMany({
    where: {
      ...(searchParams?.action ? { action: searchParams.action as never } : {}),
      ...(searchParams?.userId ? { userId: searchParams.userId } : {}),
      ...(searchParams?.from || searchParams?.to
        ? {
          createdAt: {
            ...(searchParams?.from ? { gte: new Date(searchParams.from) } : {}),
            ...(searchParams?.to ? { lte: new Date(searchParams.to) } : {}),
          },
        }
        : {}),
    },
    include: {
      user: { select: { name: true, email: true } },
      waqf: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>سجل التدقيق</CardTitle>
            <CardDescription>توثيق كامل للعمليات الحساسة داخل النظام.</CardDescription>
          </div>
          <Link href="/api/audit-logs/export">
            <Button variant="outline">تصدير CSV</Button>
          </Link>
        </div>
      </Card>

      <Card>
        <form className="grid gap-2 md:grid-cols-5">
          <Input name="action" placeholder="الإجراء (مثال: CREATE)" defaultValue={searchParams?.action ?? ""} />
          <Input name="userId" placeholder="User ID" defaultValue={searchParams?.userId ?? ""} />
          <Input name="from" type="date" defaultValue={searchParams?.from ?? ""} />
          <Input name="to" type="date" defaultValue={searchParams?.to ?? ""} />
          <Button type="submit">تطبيق الفلاتر</Button>
        </form>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <Table>
            <THead>
              <TR>
                <TH>الوقت</TH>
                <TH>الإجراء</TH>
                <TH>الكيان</TH>
                <TH>الوقف</TH>
                <TH>المستخدم</TH>
                <TH>تفاصيل</TH>
              </TR>
            </THead>
            <TBody>
              {logs.map((log) => (
                <TR key={log.id}>
                  <TD>{new Date(log.createdAt).toLocaleString("ar-SA")}</TD>
                  <TD>{log.action}</TD>
                  <TD>{log.entity}</TD>
                  <TD>{log.waqf?.name ?? "-"}</TD>
                  <TD>{log.user?.name ?? log.user?.email ?? "-"}</TD>
                  <TD>{log.details ?? "-"}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
