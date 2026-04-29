import { Landmark } from "lucide-react";
import { cn } from "@/lib/utils";

export default function BrandLogo({ className }: { className?: string }) {
  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-waqf-gold/20 text-waqf-gold">
        <Landmark className="h-5 w-5" />
      </span>
      <div>
        <p className="text-sm font-bold text-waqf-gold">وقف رقمي</p>
        <p className="text-[11px] text-zinc-300">Digital Waqf SaaS</p>
      </div>
    </div>
  );
}
