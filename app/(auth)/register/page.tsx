"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { FormEvent, useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"NAZER" | "GOVERNMENT" | "AUDITOR">("NAZER");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !phone.trim() || !password || !confirmPassword) {
      setError("جميع الحقول مطلوبة");
      return;
    }

    if (password.length < 8) {
      setError("كلمة المرور يجب أن تكون 8 أحرف على الأقل");
      return;
    }

    if (password !== confirmPassword) {
      setError("كلمتا المرور غير متطابقتين");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email: normalizedEmail, phone: phone.trim(), password, role }),
      });

      if (!response.ok) {
        setError("تعذر إنشاء الحساب. قد يكون البريد مستخدمًا بالفعل.");
        return;
      }
      const loginResponse = await signIn("credentials", {
        email: normalizedEmail,
        password,
        redirect: false,
      });
      if (loginResponse?.error) {
        setError("تم إنشاء الحساب، لكن فشل تسجيل الدخول التلقائي. سجّل الدخول يدويًا.");
        router.replace("/login");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("حدث خطأ غير متوقع، حاول مرة أخرى");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-waqf-sand p-4" dir="rtl">
      <div className="max-w-md w-full rounded-2xl border border-gray-100 border-t-4 border-t-waqf-gold bg-white p-8 shadow-2xl">
        <div className="mb-6 text-right">
          <h1 className="text-2xl font-bold text-waqf-text-dark">إنشاء حساب جديد</h1>
          <p className="mt-1 text-sm text-waqf-green/70">ابدأ رحلتك في إدارة الأوقاف الرقمية باحترافية</p>
        </div>

        {error ? (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-text">الاسم الكامل</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11 w-full rounded-xl border border-border px-4 text-sm focus:border-transparent focus:ring-2 focus:ring-waqf-gold outline-none transition-all"
              placeholder="أدخل الاسم"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-text">البريد الإلكتروني</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full rounded-xl border border-border px-4 text-sm focus:border-transparent focus:ring-2 focus:ring-waqf-gold outline-none transition-all"
              placeholder="name@example.com"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-text">رقم الجوال</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-11 w-full rounded-xl border border-border px-4 text-sm focus:border-transparent focus:ring-2 focus:ring-waqf-gold outline-none transition-all"
              placeholder="05xxxxxxxx"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-text">كلمة المرور</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 w-full rounded-xl border border-border px-4 text-sm focus:border-transparent focus:ring-2 focus:ring-waqf-gold outline-none transition-all"
              placeholder="********"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-text">تأكيد كلمة المرور</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="h-11 w-full rounded-xl border border-border px-4 text-sm focus:border-transparent focus:ring-2 focus:ring-waqf-gold outline-none transition-all"
              placeholder="********"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-text">نوع المستخدم</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "NAZER" | "GOVERNMENT" | "AUDITOR")}
              className="h-11 w-full rounded-xl border border-border px-4 text-sm focus:border-transparent focus:ring-2 focus:ring-waqf-gold outline-none transition-all"
            >
              <option value="NAZER">ناظر</option>
              <option value="GOVERNMENT">جهة حكومية</option>
              <option value="AUDITOR">مدقق</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="h-11 w-full rounded-xl bg-waqf-green text-sm font-semibold text-white transition-all duration-300 hover:bg-waqf-olive disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "جاري التسجيل..." : "تسجيل"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-waqf-green/80">
          لديك حساب؟{" "}
          <Link href="/login" className="font-semibold text-waqf-gold transition-all duration-300 hover:underline">
            تسجيل الدخول
          </Link>
        </p>
      </div>
    </main>
  );
}
