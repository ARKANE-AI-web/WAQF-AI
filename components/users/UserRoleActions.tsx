"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { UserRole } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

const roles: UserRole[] = ["SUPER_ADMIN", "NAZER", "GOVERNMENT", "AUDITOR"];

const labels: Record<UserRole, string> = {
  SUPER_ADMIN: "مدير شامل",
  NAZER: "ناظر",
  GOVERNMENT: "جهة حكومية",
  AUDITOR: "مدقق",
};

export default function UserRoleActions({ userId, currentRole }: { userId: string; currentRole: UserRole }) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [role, setRole] = useState<UserRole>(currentRole);
  const [loading, setLoading] = useState(false);

  const updateRole = async () => {
    setLoading(true);
    const res = await fetch(`/api/users/${userId}/role`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    setLoading(false);

    if (res.ok) {
      pushToast({ type: "success", title: "تم تحديث الدور بنجاح" });
      router.refresh();
    } else {
      pushToast({ type: "error", title: "تعذر تحديث الدور" });
    }
  };

  return (
    <div className="flex items-center gap-2">
      <select
        className="h-10 rounded-xl border border-waqf-gold/30 bg-white px-3 text-sm"
        value={role}
        onChange={(e) => setRole(e.target.value as UserRole)}
      >
        {roles.map((item) => (
          <option key={item} value={item}>
            {labels[item]}
          </option>
        ))}
      </select>
      <Button size="sm" onClick={updateRole} disabled={loading}>
        {loading ? "جاري..." : "حفظ"}
      </Button>
    </div>
  );
}
