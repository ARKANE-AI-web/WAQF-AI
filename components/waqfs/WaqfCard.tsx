import Link from "next/link";
import { Landmark, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type WaqfCardProps = {
  waqf: {
    id: string;
    name: string;
    description?: string | null;
    assetsCount?: number;
    beneficiariesCount?: number;
  };
};

export default function WaqfCard({ waqf }: WaqfCardProps) {
  return (
    <Link href={`/waqfs/${waqf.id}`}>
      <Card className="h-full transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
        <div className="mb-3 flex items-center justify-between">
          <Badge>وقف نشط</Badge>
          <Landmark className="h-4 w-4 text-waqf-gold" />
        </div>
        <h3 className="text-lg font-semibold text-text">{waqf.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{waqf.description ?? "لا يوجد وصف لهذا الوقف حتى الآن"}</p>
        <div className="mt-4 flex items-center gap-4 text-sm text-muted">
          <span>الأصول: {waqf.assetsCount ?? 0}</span>
          <span className="inline-flex items-center gap-1"><Users className="h-4 w-4" /> {waqf.beneficiariesCount ?? 0}</span>
        </div>
      </Card>
    </Link>
  );
}