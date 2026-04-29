"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { FormEvent, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("الرجاء إدخال البريد الإلكتروني وكلمة المرور");
      return;
    }
    setIsLoading(true);
    const response = await signIn("credentials", {
      email: email.trim().toLowerCase(),
      password,
      redirect: false,
    });
    setIsLoading(false);
    if (response?.error) {
      setError("بيانات الدخول غير صحيحة");
      return;
    }
    router.replace("/dashboard");
    router.refresh();
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-waqf-sand p-4" dir="rtl">
      <div className="w-full max-w-md rounded-2xl border border-gray-100 border-t-4 border-t-waqf-gold bg-white p-8 shadow-2xl">
        <div className="mb-6 text-right">
          <h1 className="text-2xl font-bold text-waqf-text-dark">تسجيل الدخول</h1>
          <p className="mt-1 text-sm text-waqf-green/70">مرحبًا بعودتك إلى منصة وقف رقمي</p>
        </div>
        {error ? <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-waqf-text-dark">البريد الإلكتروني</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 w-full rounded-xl border border-border px-4 text-sm outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-waqf-gold" placeholder="name@example.com" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-waqf-text-dark">كلمة المرور</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 w-full rounded-xl border border-border px-4 text-sm outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-waqf-gold" placeholder="********" />
          </div>
          <button type="submit" disabled={isLoading} className="h-11 w-full rounded-xl bg-waqf-green text-sm font-semibold text-white transition-all duration-300 hover:bg-waqf-olive disabled:opacity-60">
            {isLoading ? "جاري الدخول..." : "دخول"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-waqf-green/80">لا تملك حسابًا؟ <Link href="/register" className="font-semibold text-waqf-gold hover:underline">إنشاء حساب</Link></p>
      </div>
    </main>
  );
}
