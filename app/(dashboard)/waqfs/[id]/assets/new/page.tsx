"use client";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { canEditWaqf } from "@/lib/rbac";

const schema = z.object({
  name: z.string().min(2, "اسم الأصل مطلوب"),
  type: z.string().min(2, "نوع الأصل مطلوب"),
  value: z.coerce.number().min(1, "القيمة يجب أن تكون أكبر من صفر"),
});

type FormValues = z.input<typeof schema>;

export default function NewAssetPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { data, status } = useSession();
  const { pushToast } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    const parsed = schema.parse(values);
    const res = await fetch(`/api/waqfs/${params.id}/assets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed),
    });

    if (res.ok) {
      pushToast({ type: "success", title: "تمت إضافة الأصل بنجاح" });
      router.push(`/waqfs/${params.id}`);
    } else {
      pushToast({ type: "error", title: "تعذر إضافة الأصل" });
    }
  };

  const role = (data?.user as { role?: "SUPER_ADMIN" | "NAZER" | "GOVERNMENT" | "AUDITOR" } | undefined)?.role;
  useEffect(() => {
    if (status === "authenticated" && role && !canEditWaqf(role)) {
      router.replace(`/waqfs/${params.id}`);
    }
  }, [status, role, router, params.id]);

  if (status === "authenticated" && role && !canEditWaqf(role)) return null;

  return (
    <Card className="mx-auto max-w-2xl bg-white">
      <CardTitle>إضافة أصل جديد</CardTitle>
      <CardDescription className="mb-4">أدخل بيانات الأصل وربطه بالوقف الحالي.</CardDescription>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Input aria-label="اسم الأصل" placeholder="اسم الأصل" {...register("name")} />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>
        <div>
          <Input aria-label="نوع الأصل" placeholder="نوع الأصل (عقار، أسهم، نقدي...)" {...register("type")} />
          {errors.type && <p className="mt-1 text-xs text-red-600">{errors.type.message}</p>}
        </div>
        <div>
          <Input aria-label="قيمة الأصل" type="number" placeholder="القيمة (ر.س)" {...register("value")} />
          {errors.value && <p className="mt-1 text-xs text-red-600">{errors.value.message}</p>}
        </div>
        <Button disabled={isSubmitting}>{isSubmitting ? "جاري الحفظ..." : "حفظ الأصل"}</Button>
      </form>
    </Card>
  );
}
