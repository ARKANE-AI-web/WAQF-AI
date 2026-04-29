"use client";

import { useEffect, useState } from "react";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

export default function SubscriptionCodesManager() {
  const { pushToast } = useToast();
  const [codes, setCodes] = useState<Array<{
    id: string;
    code: string;
    plan: "STARTER" | "PRO" | "ENTERPRISE";
    status: "ACTIVE" | "USED" | "EXPIRED" | "DISABLED";
    expiresAt?: string | null;
    usedCount: number;
    maxUses: number;
    note?: string | null;
  }>>([]);
  const [count, setCount] = useState("5");
  const [plan, setPlan] = useState<"STARTER" | "PRO" | "ENTERPRISE">("PRO");
  const [maxUses, setMaxUses] = useState("1");
  const [expiresAt, setExpiresAt] = useState("");
  const [loading, setLoading] = useState(false);

  const loadCodes = async () => {
    const res = await fetch("/api/subscription-codes");
    if (!res.ok) return;
    setCodes(await res.json());
  };

  useEffect(() => {
    void loadCodes();
  }, []);

  const createBatch = async () => {
    setLoading(true);
    const res = await fetch("/api/subscription-codes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        count: Math.max(1, Math.min(100, Number(count) || 1)),
        plan,
        maxUses: Math.max(1, Math.min(100, Number(maxUses) || 1)),
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
      }),
    });
    setLoading(false);
    if (!res.ok) {
      pushToast({ type: "error", title: "تعذر إنشاء الرموز" });
      return;
    }
    pushToast({ type: "success", title: "تم إنشاء دفعة رموز جديدة" });
    await loadCodes();
  };

  const copyAll = async () => {
    if (!codes.length) return;
    await navigator.clipboard.writeText(codes.map((c) => c.code).join("\n"));
    pushToast({ type: "success", title: "تم نسخ جميع الرموز" });
  };

  const updateStatus = async (id: string, status: "ACTIVE" | "USED" | "EXPIRED" | "DISABLED") => {
    const res = await fetch(`/api/subscription-codes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      pushToast({ type: "error", title: "تعذر تحديث الحالة" });
      return;
    }
    pushToast({ type: "success", title: "تم تحديث الحالة" });
    await loadCodes();
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>مولد رموز الاشتراك</CardTitle>
        <CardDescription className="mt-2">إدارة الرموز متاحة للمسؤول الأعلى فقط.</CardDescription>
        <div className="mt-4 grid gap-2 md:grid-cols-4">
          <Input type="number" min={1} max={100} value={count} onChange={(e) => setCount(e.target.value)} placeholder="عدد الرموز" />
          <select value={plan} onChange={(e) => setPlan(e.target.value as "STARTER" | "PRO" | "ENTERPRISE")} className="h-11 rounded-xl border border-waqf-gold/30 bg-white px-3 text-sm">
            <option value="STARTER">STARTER</option>
            <option value="PRO">PRO</option>
            <option value="ENTERPRISE">ENTERPRISE</option>
          </select>
          <Input type="number" min={1} max={100} value={maxUses} onChange={(e) => setMaxUses(e.target.value)} placeholder="عدد مرات الاستخدام" />
          <Input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} placeholder="تاريخ الانتهاء" />
        </div>
        <div className="mt-2 flex gap-2">
          <Button onClick={createBatch} disabled={loading}>{loading ? "جاري..." : "توليد دفعة"}</Button>
          <Button variant="outline" onClick={copyAll} disabled={!codes.length}>نسخ الكل</Button>
        </div>
      </Card>

      <Card>
        <CardTitle>الرموز المخزنة في النظام</CardTitle>
        <div className="mt-3 space-y-2">
          {codes.length === 0 ? (
            <p className="text-sm text-muted">لا توجد رموز حتى الآن.</p>
          ) : (
            codes.map((row) => (
              <div key={row.id} className="rounded-lg border border-waqf-gold/20 bg-white px-3 py-2 text-sm">
                <p className="font-mono text-sm">{row.code}</p>
                <p className="text-xs text-muted">
                  الخطة: {row.plan} | الحالة: {row.status} | الاستخدام: {row.usedCount}/{row.maxUses}
                  {row.expiresAt ? ` | انتهاء: ${new Date(row.expiresAt).toLocaleDateString("ar-SA")}` : ""}
                </p>
                <div className="mt-2 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => updateStatus(row.id, "ACTIVE")}>تفعيل</Button>
                  <Button size="sm" variant="outline" onClick={() => updateStatus(row.id, "DISABLED")}>تعطيل</Button>
                  <Button size="sm" variant="outline" onClick={() => updateStatus(row.id, "EXPIRED")}>منتهي</Button>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
