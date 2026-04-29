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
  name: z.string().min(2, "اسم المستفيد مطلوب"),
  sharePercent: z.coerce.number().min(1, "النسبة يجب أن تكون على الأقل 1%").max(100, "النسبة لا يمكن أن تتجاوز 100%"),
});

type FormInput = z.input<typeof schema>;

export default function NewBeneficiaryPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { data, status } = useSession();
  const { pushToast } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormInput>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormInput) => {
    const parsed = schema.parse(values);
    const res = await fetch(`/api/waqfs/${params.id}/beneficiaries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed),
    });

    if (res.ok) {
      pushToast({ type: "success", title: "تمت إضافة المستفيد بنجاح" });
      router.push(`/waqfs/${params.id}`);
    } else {
      pushToast({ type: "error", title: "تعذر إضافة المستفيد" });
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
      <CardTitle>إضافة مستفيد جديد</CardTitle>
      <CardDescription className="mb-4">حدد بيانات المستفيد ونسبة الاستحقاق من عوائد الوقف.</CardDescription>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Input aria-label="اسم المستفيد" placeholder="اسم المستفيد" {...register("name")} />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>
        <div>
          <Input aria-label="نسبة الاستحقاق" type="number" placeholder="نسبة الاستحقاق %" {...register("sharePercent")} />
          {errors.sharePercent && <p className="mt-1 text-xs text-red-600">{errors.sharePercent.message}</p>}
        </div>
        <Button disabled={isSubmitting}>{isSubmitting ? "جاري الحفظ..." : "حفظ المستفيد"}</Button>
      </form>
    </Card>
  );
}
