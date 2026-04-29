import { notFound } from "next/navigation";
import { Landmark, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export default async function PublicWaqfPage({ params }: { params: { id: string } }) {
  const waqf = await prisma.waqf.findUnique({
    where: { id: params.id },
    include: { assets: true, beneficiaries: true },
  });

  if (!waqf) notFound();

  return (
    <main dir="rtl" className="min-h-screen bg-waqf-sand py-10">
      <div className="mx-auto max-w-4xl space-y-4 px-4">
        <Card className="bg-white">
          <div className="mb-3 flex items-center justify-between">
            <Badge>ملف وقف عام</Badge>
            <Landmark className="h-5 w-5 text-waqf-gold" />
          </div>
          <CardTitle className="text-2xl">{waqf.name}</CardTitle>
          <CardDescription className="mt-2">{waqf.description ?? "لا يوجد وصف متاح."}</CardDescription>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardTitle className="text-base">عدد الأصول</CardTitle>
            <p className="mt-2 text-3xl font-bold text-waqf-green">{waqf.assets.length}</p>
          </Card>
          <Card>
            <CardTitle className="text-base">عدد المستفيدين</CardTitle>
            <p className="mt-2 inline-flex items-center gap-2 text-3xl font-bold text-waqf-green">
              <Users className="h-6 w-6 text-waqf-gold" /> {waqf.beneficiaries.length}
            </p>
          </Card>
        </div>
      </div>
    </main>
  );
}
