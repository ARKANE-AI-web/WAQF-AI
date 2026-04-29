"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Bell, Lock, Menu, Search, UserCircle2 } from "lucide-react";
import { signOut } from "next-auth/react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { distributionStatusClassMap, distributionStatusLabelMap, type DistributionRequestStatus } from "@/lib/distribution-status";
import { roleLabels } from "@/lib/rbac";

export default function Topbar({ onOpenMobileMenu }: { onOpenMobileMenu: () => void }) {
  const { data } = useSession();
  const role = (data?.user as { role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined)?.role ?? "NAZER";
  const canApprove = role === "SUPER_ADMIN";
  const notificationsEnabled = role === "SUPER_ADMIN";
  const [notifications, setNotifications] = useState<Array<{ id: string; waqf: { id: string; name: string }; month: string; status: DistributionRequestStatus; approvalsCount: number; requiredApprovals: number }>>([]);

  useEffect(() => {
    let mounted = true;
    if (!notificationsEnabled) {
      setNotifications([]);
      return () => {
        mounted = false;
      };
    }

    const loadNotifications = async () => {
      const statuses = canApprove ? ["PENDING", "IN_REVIEW"] : ["IN_REVIEW"];
      const responses = await Promise.all(
        statuses.map((status) => fetch(`/api/distribution-requests?status=${status}`)),
      );
      const payloads = await Promise.all(
        responses.map(async (res) => (res.ok ? res.json() : { items: [] })),
      );
      const merged = payloads.flatMap((p) => p.items ?? []);
      if (mounted) {
        setNotifications(merged.slice(0, 6));
      }
    };

    void loadNotifications();
    const interval = setInterval(() => {
      void loadNotifications();
    }, 30000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [canApprove, notificationsEnabled]);

  const unreadCount = notifications.length;
  const notificationLabel = useMemo(
    () => (canApprove ? "طلبات بحاجة لاعتمادك" : "طلبات بانتظار الاعتماد النهائي"),
    [canApprove],
  );

  return (
    <header className="sticky top-0 z-20 border-b border-waqf-gold/20 bg-waqf-sand/70 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 md:px-6">
        <Button variant="ghost" size="icon" className="md:hidden" onClick={onOpenMobileMenu} aria-label="فتح القائمة">
          <Menu className="h-5 w-5" />
        </Button>

        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-waqf-green/70" />
          <Input placeholder="ابحث عن وقف، أصل، مستفيد..." className="border-waqf-gold/30 bg-white/70 pr-9" />
        </div>

        <Button
          variant="ghost"
          size="icon"
          aria-label="تسجيل الخروج"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="text-red-600 hover:bg-red-50 hover:text-red-700"
        >
          <Lock className="h-5 w-5" />
        </Button>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <Button variant="ghost" size="icon" aria-label="الإشعارات" className="relative">
              <Bell className="h-5 w-5 text-waqf-green" />
              {unreadCount > 0 ? (
                <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-waqf-gold px-1 text-[10px] font-bold text-waqf-green">
                  {unreadCount}
                </span>
              ) : null}
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="end" className="w-80 rounded-xl border border-waqf-gold/20 bg-white p-2 shadow-lg">
              <div className="mb-2 px-2 py-1">
                <p className="text-sm font-semibold text-text">الإشعارات</p>
                <p className="text-xs text-muted">{notificationLabel}</p>
              </div>
              {notifications.length === 0 ? (
                <div className="rounded-lg px-2 py-3 text-sm text-muted">لا توجد إشعارات جديدة.</div>
              ) : (
                notifications.map((item) => (
                  <DropdownMenu.Item
                    key={item.id}
                    asChild
                    className="cursor-pointer rounded-lg px-2 py-2 text-sm outline-none transition-all duration-300 hover:bg-waqf-sand"
                  >
                    <Link href={`/distributions?waqfId=${item.waqf.id}`}>
                      <div className="flex flex-col gap-1">
                        <p className="font-semibold text-text">{item.waqf.name} - {item.month}</p>
                        <div className="flex items-center gap-2 text-xs">
                          <span className={`rounded-md px-2 py-0.5 font-semibold ${distributionStatusClassMap[item.status]}`}>
                            {distributionStatusLabelMap[item.status]}
                          </span>
                          <span className="text-muted">
                            الاعتمادات: {item.approvalsCount}/{item.requiredApprovals}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </DropdownMenu.Item>
                ))
              )}
              <DropdownMenu.Separator className="my-1 h-px bg-border" />
              <DropdownMenu.Item asChild className="cursor-pointer rounded-lg px-2 py-2 text-sm text-waqf-green outline-none hover:bg-waqf-sand">
                <Link href="/distributions">عرض جميع طلبات التوزيع</Link>
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <Button variant="outline" className="gap-2 border-waqf-gold/40 bg-white/70 text-waqf-green hover:bg-white">
              <UserCircle2 className="h-4 w-4 text-waqf-gold" />
              <span>{roleLabels[role]}</span>
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="end" className="min-w-44 rounded-xl border border-waqf-gold/20 bg-white p-1 shadow-lg">
              <DropdownMenu.Item asChild className="cursor-pointer rounded-lg px-3 py-2 text-sm outline-none transition-all duration-300 hover:bg-waqf-sand">
                <Link href="/profile">الملف الشخصي</Link>
              </DropdownMenu.Item>
              <DropdownMenu.Item asChild className="cursor-pointer rounded-lg px-3 py-2 text-sm outline-none transition-all duration-300 hover:bg-waqf-sand">
                <Link href="/settings">الإعدادات</Link>
              </DropdownMenu.Item>
              {role === "SUPER_ADMIN" ? (
                <DropdownMenu.Item asChild className="cursor-pointer rounded-lg px-3 py-1 text-[10px] text-waqf-green/30 outline-none transition-all duration-300 hover:bg-waqf-sand hover:text-waqf-green/60">
                  <Link href="/subscription-codes">•••</Link>
                </DropdownMenu.Item>
              ) : null}
              <DropdownMenu.Separator className="my-1 h-px bg-border" />
              <DropdownMenu.Item
                onSelect={() => signOut({ callbackUrl: "/login" })}
                className="cursor-pointer rounded-lg px-3 py-2 text-sm text-red-600 outline-none transition-all duration-300 hover:bg-red-50"
              >
                تسجيل الخروج
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}