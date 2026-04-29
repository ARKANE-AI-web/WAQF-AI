"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { canCreateWaqf } from "@/lib/rbac";

const formSchema = z.object({
  name: z.string().min(2, "اسم الوقف مطلوب"),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function NewWaqfPage() {
  const router = useRouter();
  const { data, status } = useSession();
  const { pushToast } = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", description: "" },
  });

  const onSubmit = async (values: FormValues) => {
    const res = await fetch("/api/waqfs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (res.ok) {
      pushToast({ type: "success", title: "تم إنشاء الوقف بنجاح" });
      router.push("/waqfs");
    } else {
      pushToast({ type: "error", title: "فشل إنشاء الوقف", description: "تحقق من البيانات ثم حاول مرة أخرى." });
    }
  };

  const role = (data?.user as { role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined)?.role;
  useEffect(() => {
    if (status === "authenticated" && role && !canCreateWaqf(role)) {
      router.replace("/waqfs");
    }
  }, [status, role, router]);

  if (status === "authenticated" && role && !canCreateWaqf(role)) return null;

  return (
    <Card className="mx-auto max-w-3xl bg-white">
      <CardTitle>إنشاء وقف جديد</CardTitle>
      <CardDescription className="mb-4">أدخل بيانات الوقف الأساسية لبدء إدارته داخل النظام.</CardDescription>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Input aria-label="اسم الوقف" placeholder="اسم الوقف" {...register("name")} />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>
        <div>
          <Textarea aria-label="وصف الوقف" placeholder="وصف الوقف وأهدافه" {...register("description")} />
        </div>
        <Button disabled={isSubmitting}>{isSubmitting ? "جاري الحفظ..." : "حفظ الوقف"}</Button>
      </form>
    </Card>
  );
}