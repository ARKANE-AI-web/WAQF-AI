import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { roleLabels } from "@/lib/rbac";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import UserRoleActions from "@/components/users/UserRoleActions";

export default async function UsersPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as { role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined)?.role;
  if (role !== "SUPER_ADMIN") redirect("/dashboard");

  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-4" dir="rtl">
      <Card>
        <CardTitle>إدارة المستخدمين والصلاحيات</CardTitle>
        <CardDescription className="mb-4">تعيين الأدوار: مدير شامل، ناظر، جهة حكومية، مدقق.</CardDescription>
        <div className="space-y-2">
          {users.map((user) => (
            <div key={user.id} className="flex flex-col gap-2 rounded-xl border border-waqf-gold/20 p-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-semibold text-waqf-text-dark">{user.name ?? "بدون اسم"}</p>
                <p className="text-sm text-waqf-green/70">{user.email}</p>
                <p className="text-xs text-waqf-green/70">الدور الحالي: {roleLabels[user.role]}</p>
              </div>
              <UserRoleActions userId={user.id} currentRole={user.role} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
