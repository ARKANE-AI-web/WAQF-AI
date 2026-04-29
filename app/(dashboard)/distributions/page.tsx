import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canApproveDistribution, canRequestDistribution, canViewWaqf } from "@/lib/rbac";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import DistributionRequestsClient from "@/components/distributions/DistributionRequestsClient";

export default async function DistributionsPage({ searchParams }: { searchParams?: { waqfId?: string } }) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined;
  const role = user?.role ?? "NAZER";
  const canView = canViewWaqf(role);

  const waqfs = canView
    ? await prisma.waqf.findMany({
      where: role === "SUPER_ADMIN" || role === "AUDITOR" ? {} : { ownerId: user?.id },
      select: { id: true, name: true },
      orderBy: { createdAt: "desc" },
    })
    : [];

  return (
    <div className="space-y-5">
      <Card>
        <CardTitle>طلبات التوزيع</CardTitle>
        <CardDescription className="mt-2">
          سير العمل: إنشاء طلب توزيع ثم مراجعته واعتماده قبل التنفيذ الفعلي.
        </CardDescription>
      </Card>

      <DistributionRequestsClient
        waqfs={waqfs}
        canRequest={canRequestDistribution(role)}
        canApprove={canApproveDistribution(role)}
        initialWaqfId={searchParams?.waqfId}
      />
    </div>
  );
}
