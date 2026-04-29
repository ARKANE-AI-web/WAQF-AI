"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { distributionStatusClassMap, distributionStatusLabelMap, type DistributionRequestStatus } from "@/lib/distribution-status";

type WaqfOption = { id: string; name: string };
type RequestItem = {
  id: string;
  month: string;
  status: DistributionRequestStatus;
  approvalsCount: number;
  requiredApprovals: number;
  note?: string | null;
  waqf: { id: string; name: string };
  requestedBy?: { name?: string | null; email?: string | null } | null;
  approvedBy?: { name?: string | null; email?: string | null } | null;
  approvals?: Array<{
    id: string;
    decision: "APPROVE" | "REJECT";
    note?: string | null;
    createdAt: string;
    approver: { id: string; name?: string | null; email?: string | null };
  }>;
  createdAt: string;
};

export default function DistributionRequestsClient({
  waqfs,
  canRequest,
  canApprove,
  initialWaqfId,
}: {
  waqfs: WaqfOption[];
  canRequest: boolean;
  canApprove: boolean;
  initialWaqfId?: string;
}) {
  const { pushToast } = useToast();
  const [items, setItems] = useState<RequestItem[]>([]);
  const [waqfId, setWaqfId] = useState(initialWaqfId && waqfs.some((w) => w.id === initialWaqfId) ? initialWaqfId : (waqfs[0]?.id ?? ""));
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState<"ALL" | "PENDING" | "IN_REVIEW" | "APPROVED" | "REJECTED">("ALL");
  const [filterMonth, setFilterMonth] = useState("");
  const [filterWaqfId, setFilterWaqfId] = useState(initialWaqfId ?? "");
  const [showOnlyOverdue, setShowOnlyOverdue] = useState(false);

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (filterStatus !== "ALL") params.set("status", filterStatus);
    if (filterMonth) params.set("month", filterMonth);
    if (filterWaqfId) params.set("waqfId", filterWaqfId);
    const res = await fetch(`/api/distribution-requests?${params.toString()}`);
    if (!res.ok) return;
    const json = await res.json();
    setItems(json.items ?? []);
  }, [filterStatus, filterMonth, filterWaqfId]);

  useEffect(() => {
    void load();
  }, [load]);

  const prioritizedItems = [...items]
    .map((item) => {
      const ageDays = Math.floor((Date.now() - new Date(item.createdAt).getTime()) / (1000 * 60 * 60 * 24));
      const isOverdue = (item.status === "PENDING" || item.status === "IN_REVIEW") && ageDays >= 3;
      return { item, ageDays, isOverdue };
    })
    .filter((row) => (showOnlyOverdue ? row.isOverdue : true))
    .sort((a, b) => {
      if (a.isOverdue !== b.isOverdue) return a.isOverdue ? -1 : 1;
      if (a.item.status !== b.item.status) {
        const statusRank: Record<RequestItem["status"], number> = {
          PENDING: 0,
          IN_REVIEW: 1,
          REJECTED: 2,
          APPROVED: 3,
        };
        return statusRank[a.item.status] - statusRank[b.item.status];
      }
      return new Date(b.item.createdAt).getTime() - new Date(a.item.createdAt).getTime();
    });

  const createRequest = async () => {
    if (!waqfId || !month) return;
    setLoading(true);
    const res = await fetch("/api/distribution-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ waqfId, month, note }),
    });
    setLoading(false);
    if (res.ok) {
      pushToast({ type: "success", title: "تم إنشاء طلب التوزيع" });
      setNote("");
      await load();
    } else {
      pushToast({ type: "error", title: "تعذر إنشاء الطلب" });
    }
  };

  const approve = async (id: string) => {
    const res = await fetch(`/api/distribution-requests/${id}/approve`, { method: "PATCH" });
    if (res.ok) {
      const json = await res.json();
      pushToast({
        type: "success",
        title: json.status === "IN_REVIEW" ? "تمت الموافقة الأولى وجار انتظار اعتماد ثانٍ" : "تم اعتماد الطلب وتنفيذ التوزيع",
      });
      await load();
    } else {
      pushToast({ type: "error", title: "تعذر اعتماد الطلب" });
    }
  };

  const reject = async (id: string) => {
    const reason = window.prompt("سبب الرفض");
    if (!reason) return;
    const res = await fetch(`/api/distribution-requests/${id}/reject`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note: reason }),
    });
    if (res.ok) {
      pushToast({ type: "success", title: "تم رفض الطلب" });
      await load();
    } else {
      pushToast({ type: "error", title: "تعذر رفض الطلب" });
    }
  };

  return (
    <div className="space-y-4">
      {canRequest ? (
        <Card className="space-y-3">
          <h3 className="text-sm font-semibold text-text">إنشاء طلب توزيع جديد</h3>
          <div className="grid gap-2 md:grid-cols-3">
            <select
              value={waqfId}
              onChange={(e) => setWaqfId(e.target.value)}
              className="h-10 rounded-xl border border-waqf-gold/30 bg-white px-3 text-sm"
            >
              {waqfs.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
            <Input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
            <Input placeholder="ملاحظة (اختياري)" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <Button onClick={createRequest} disabled={loading}>{loading ? "جاري..." : "إنشاء الطلب"}</Button>
        </Card>
      ) : null}

      <Card className="space-y-2">
        <h3 className="text-sm font-semibold text-text">قائمة طلبات التوزيع</h3>
        <div className="grid gap-2 md:grid-cols-3">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as "ALL" | "PENDING" | "IN_REVIEW" | "APPROVED" | "REJECTED")}
            className="h-10 rounded-xl border border-waqf-gold/30 bg-white px-3 text-sm"
          >
            <option value="ALL">كل الحالات</option>
            <option value="PENDING">قيد الانتظار</option>
            <option value="IN_REVIEW">قيد المراجعة</option>
            <option value="APPROVED">معتمد</option>
            <option value="REJECTED">مرفوض</option>
          </select>
          <Input type="month" value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)} />
          <select
            value={filterWaqfId}
            onChange={(e) => setFilterWaqfId(e.target.value)}
            className="h-10 rounded-xl border border-waqf-gold/30 bg-white px-3 text-sm"
          >
            <option value="">كل الأوقاف</option>
            {waqfs.map((w) => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
        </div>
        <label className="mt-1 inline-flex items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={showOnlyOverdue}
            onChange={(e) => setShowOnlyOverdue(e.target.checked)}
          />
          عرض الطلبات المتأخرة فقط (SLA)
        </label>
        {prioritizedItems.length === 0 ? (
          <p className="text-sm text-muted">لا توجد طلبات توزيع حالياً.</p>
        ) : (
          prioritizedItems.map(({ item, ageDays, isOverdue }) => (
            <div key={item.id} className="rounded-xl border border-waqf-gold/20 p-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-text">{item.waqf.name} - {item.month}</p>
                <div className="flex items-center gap-2">
                  {isOverdue ? (
                    <span className="rounded-lg bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">
                      متأخر SLA ({ageDays} يوم)
                    </span>
                  ) : (
                    <span className="rounded-lg bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">
                      ضمن SLA ({ageDays} يوم)
                    </span>
                  )}
                  <span className={`rounded-lg px-2 py-1 text-xs font-semibold ${distributionStatusClassMap[item.status]}`}>
                    {distributionStatusLabelMap[item.status]}
                  </span>
                </div>
              </div>
              <p className="mt-1 text-muted">المنشئ: {item.requestedBy?.name ?? item.requestedBy?.email ?? "غير معروف"}</p>
              <p className="text-muted">الاعتمادات: {item.approvalsCount}/{item.requiredApprovals}</p>
              {item.note ? <p className="text-muted">ملاحظة: {item.note}</p> : null}
              {item.approvals?.length ? (
                <div className="mt-2 rounded-lg bg-waqf-sand/60 p-2">
                  <p className="text-xs font-semibold text-text">سجل الاعتماد</p>
                  <div className="mt-1 space-y-1 text-xs text-muted">
                    {item.approvals.map((ap) => (
                      <p key={ap.id}>
                        {ap.decision === "APPROVE" ? "موافقة" : "رفض"} - {ap.approver.name ?? ap.approver.email ?? "مستخدم"} - {new Date(ap.createdAt).toLocaleString("ar-SA")}
                      </p>
                    ))}
                  </div>
                </div>
              ) : null}
              {canApprove && (item.status === "PENDING" || item.status === "IN_REVIEW") ? (
                <div className="mt-2 flex gap-2">
                  <Button size="sm" onClick={() => approve(item.id)}>اعتماد وتنفيذ</Button>
                  <Button size="sm" variant="outline" onClick={() => reject(item.id)}>رفض</Button>
                </div>
              ) : null}
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
