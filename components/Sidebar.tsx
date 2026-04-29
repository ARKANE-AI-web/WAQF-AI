"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { BarChart3, FileClock, HandCoins, Home, Landmark, ShieldCheck, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "الرئيسية", icon: Home },
  { href: "/waqfs", label: "الأوقاف", icon: Landmark },
  { href: "/distributions", label: "طلبات التوزيع", icon: HandCoins },
  { href: "/reports", label: "التقارير", icon: BarChart3 },
  { href: "/ai-suggestion", label: "اقتراح ذكي", icon: Sparkles },
];

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { data } = useSession();
  const role = (data?.user as { role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined)?.role;
  const finalItems = role === "SUPER_ADMIN"
    ? [
      ...navItems,
      { href: "/dashboard/users", label: "إدارة المستخدمين", icon: ShieldCheck },
      { href: "/audit-logs", label: "سجل التدقيق", icon: FileClock },
    ]
    : navItems;

  return (
    <aside className="h-full w-72 border-l border-[#d9cfbc] bg-waqf-sand p-4">
      <div className="mb-8 rounded-xl border border-waqf-gold/40 bg-white/70 p-4 text-waqf-green">
        <div className="mb-1 flex items-center gap-2">
          <Landmark className="h-5 w-5 text-waqf-gold" />
          <h2 className="text-lg font-bold">وقف رقمي</h2>
        </div>
        <p className="text-xs text-waqf-green/70">منصة SaaS لإدارة دورة حياة الوقف</p>
      </div>

      <nav className="space-y-2">
        {finalItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-300",
                isActive
                  ? "bg-waqf-gold/15 text-waqf-green"
                  : "text-waqf-green/75 hover:bg-waqf-gold/10 hover:text-waqf-green",
              )}
            >
              <Icon className="h-4 w-4" />
              <span className={cn(isActive && "font-bold")}>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}