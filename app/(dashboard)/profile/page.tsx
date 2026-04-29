import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { roleLabels } from "@/lib/rbac";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  const role = (session?.user as { role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined)?.role ?? "NAZER";
  const user = userId
    ? await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true, phone: true },
    })
    : null;

  return (
    <div className="space-y-4" dir="rtl">
      <h1 className="text-2xl font-bold text-waqf-text-dark">الملف الشخصي</h1>
      <Card className="max-w-2xl">
        <CardTitle>بيانات الحساب</CardTitle>
        <CardDescription className="mb-4">معلومات المستخدم الحالي داخل منصة وقف رقمي.</CardDescription>
        <div className="space-y-2 text-sm">
          <p><span className="font-semibold text-waqf-green">الاسم:</span> {user?.name ?? session?.user?.name ?? "غير محدد"}</p>
          <p><span className="font-semibold text-waqf-green">البريد الإلكتروني:</span> {user?.email ?? session?.user?.email ?? "غير متوفر"}</p>
          <p><span className="font-semibold text-waqf-green">رقم الجوال:</span> {user?.phone ?? "غير متوفر"}</p>
          <p><span className="font-semibold text-waqf-green">الدور:</span> {roleLabels[role]}</p>
        </div>
      </Card>
    </div>
  );
}
