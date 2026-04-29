"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";

export default function SmartSuggestionPage() {
  const { pushToast } = useToast();
  const [description, setDescription] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [loading, setLoading] = useState(false);

  const runSuggestion = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/suggestion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const json = await res.json();
      setSuggestion(json.suggestion ?? "تعذر توليد الاقتراح حاليًا.");
      pushToast({ type: "success", title: "تم توليد الاقتراح بنجاح" });
    } catch {
      pushToast({ type: "error", title: "تعذر توليد الاقتراح" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-waqf-gold" /> اقتراح ذكي</CardTitle>
        <CardDescription className="mb-4">أدخل وصفًا موجزًا للوقف، وسيقترح النظام تحسينات تشغيلية واستثمارية.</CardDescription>

        <div className="space-y-3">
          <Textarea
            placeholder="اكتب وصف الوقف الحالي، نوع الأصول، التحديات، والأهداف المستقبلية..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Button onClick={runSuggestion} disabled={loading || !description.trim()}>
            {loading ? "جاري التوليد..." : "توليد اقتراح"}
          </Button>
        </div>
      </Card>

      {suggestion && (
        <Card className="bg-white">
          <CardTitle>النتيجة</CardTitle>
          <pre className="mt-3 whitespace-pre-wrap text-sm leading-7 text-text">{suggestion}</pre>
        </Card>
      )}
    </div>
  );
}