import { cn } from "@/lib/utils";

export function Badge({ className, children }: { className?: string; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-lg border border-waqf-gold/30 bg-waqf-sand px-2.5 py-1 text-xs font-semibold text-waqf-green", className)}>{children}</span>;
}