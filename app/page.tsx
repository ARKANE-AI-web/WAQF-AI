"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BarChart3, HandCoins, Landmark, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import BrandLogo from "@/components/BrandLogo";

function CounterCard({
  value,
  suffix,
  label,
  icon,
}: {
  value: number;
  suffix: string;
  label: string;
  icon: React.ReactNode;
}) {
  const [count, setCount] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    let frame = 0;
    const duration = 1500;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      setCount(Math.floor(value * progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  const safeFormat = (n: number) => {
    try {
      return new Intl.NumberFormat("ar-SA", { numberingSystem: "arab" }).format(n);
    } catch {
      try {
        return new Intl.NumberFormat("ar-SA").format(n);
      } catch {
        return String(n);
      }
    }
  };

  const formattedCount = safeFormat(mounted ? count : 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="rounded-2xl border border-waqf-gold/30 bg-white/5 p-4 backdrop-blur-sm"
    >
      <div className="mb-2 text-waqf-gold">{icon}</div>
      <p className="text-2xl font-bold text-waqf-gold">
        {formattedCount}
        {suffix}
      </p>
      <p className="mt-1 text-sm text-zinc-300">{label}</p>
    </motion.div>
  );
}

export default function LandingPage() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  return (
    <main dir="rtl" className="min-h-screen bg-waqf-sand text-waqf-text-dark">
      <section className="relative overflow-hidden bg-waqf-olive py-24 text-white">
        <div className="absolute inset-0 bg-islamic-pattern opacity-80" />
        <header className="relative mx-auto mb-12 flex max-w-6xl items-center justify-between px-4 md:px-6">
          <BrandLogo />
          <nav className="hidden items-center gap-5 text-sm text-zinc-200 md:flex">
            <a href="#about" className="transition hover:text-waqf-gold">عن المنصة</a>
            <a href="#stats" className="transition hover:text-waqf-gold">الإحصائيات</a>
            <Link href="/terms" className="transition hover:text-waqf-gold">شروط الاستخدام</Link>
            <Link href="/privacy" className="transition hover:text-waqf-gold">سياسة الخصوصية</Link>
            <Link href="/contact" className="transition hover:text-waqf-gold">تواصل معنا</Link>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <>
                <Link
                  href="/profile"
                  className="rounded-xl border border-waqf-gold/40 px-4 py-2 text-sm font-semibold text-waqf-gold transition-all duration-300 hover:bg-white/10"
                >
                  الملف الشخصي
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="rounded-xl bg-waqf-gold px-4 py-2 text-sm font-semibold text-waqf-olive transition-all duration-300 hover:opacity-90"
                >
                  تسجيل الخروج
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-xl border border-waqf-gold/40 px-4 py-2 text-sm font-semibold text-waqf-gold transition-all duration-300 hover:bg-white/10"
                >
                  تسجيل الدخول
                </Link>
                <Link
                  href="/register"
                  className="rounded-xl bg-waqf-gold px-4 py-2 text-sm font-semibold text-waqf-olive transition-all duration-300 hover:opacity-90"
                >
                  إنشاء حساب
                </Link>
              </>
            )}
          </div>
        </header>
        <div className="relative mx-auto max-w-6xl px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-waqf-gold/40 bg-white/5 px-4 py-1 text-sm text-waqf-gold">
              <Landmark className="h-4 w-4" />
              SaaS وقفي بمستوى مؤسسي
            </p>
            <h1 className="text-3xl font-bold leading-tight md:text-5xl">
              أول منصة SaaS في العالم الإسلامي تُرقمن دورة حياة الوقف بالكامل
            </h1>
            <p className="mt-4 text-lg text-zinc-200">
              <span className="font-semibold text-waqf-gold">من التأسيس حتى التوزيع</span>
              {" "}ضمن منظومة تشغيل وامتثال وتحليل موحدة.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {isAuthenticated ? (
                <>
                  <Link href="/profile" className="rounded-xl bg-waqf-gold px-5 py-3 text-sm font-semibold text-waqf-olive transition-all duration-300 hover:opacity-90">
                    الملف الشخصي
                  </Link>
                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="rounded-xl border border-waqf-gold/40 px-5 py-3 text-sm font-semibold text-waqf-gold transition-all duration-300 hover:bg-white/10"
                  >
                    تسجيل الخروج
                  </button>
                </>
              ) : (
                <>
                  <Link href="/register" className="rounded-xl bg-waqf-gold px-5 py-3 text-sm font-semibold text-waqf-olive transition-all duration-300 hover:opacity-90">
                    ابدأ التجربة
                  </Link>
                  <Link href="/login" className="rounded-xl border border-waqf-gold/40 px-5 py-3 text-sm font-semibold text-waqf-gold transition-all duration-300 hover:bg-white/10">
                    تسجيل الدخول
                  </Link>
                </>
              )}
            </div>
          </motion.div>

          <div id="stats" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <CounterCard value={90} suffix="K+" label="وقف مسجل" icon={<Landmark className="h-5 w-5" />} />
            <CounterCard value={200} suffix="B+" label="ريال أصول" icon={<HandCoins className="h-5 w-5" />} />
            <CounterCard value={3200} suffix="+" label="جهة ناظرة" icon={<Users className="h-5 w-5" />} />
            <CounterCard value={98} suffix="%" label="دقة التقارير" icon={<BarChart3 className="h-5 w-5" />} />
          </div>
        </div>
      </section>

      <motion.section
        id="about"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="bg-waqf-sand py-20"
      >
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <h2 className="text-3xl font-bold text-waqf-text-dark md:text-4xl">
            +200 مليار ريال <span className="text-waqf-green">مجمدة</span> بلا إدارة
          </h2>
          <div className="mt-8 rounded-2xl bg-[#1C1C1C] p-8 text-zinc-200 shadow-xl">
            <p className="leading-8">
              تعاني منظومات الأوقاف التقليدية من ضعف التتبع والحوكمة، واعتماد نماذج تشغيل
              <span className="text-waqf-gold"> يدوية ومجزأة </span>
              تؤخر اتخاذ القرار وتخفض العائد. <span className="text-waqf-gold">وقف رقمي</span>
              {" "}يحوّل هذه الدورة إلى تجربة رقمية موحدة تشمل التسجيل، إدارة الأصول، الامتثال،
              وصرف التوزيعات بشفافية كاملة.
            </p>
          </div>
        </div>
      </motion.section>

      <footer className="border-t border-waqf-gold/30 bg-waqf-olive py-8 text-zinc-200">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 md:flex-row md:px-6">
          <BrandLogo />
          <div className="flex items-center gap-4 text-sm">
            <Link href="/terms" className="transition hover:text-waqf-gold">شروط الاستخدام</Link>
            <Link href="/privacy" className="transition hover:text-waqf-gold">سياسة الخصوصية</Link>
            <Link href="/contact" className="transition hover:text-waqf-gold">تواصل معنا</Link>
            <Link href="/login" className="transition hover:text-waqf-gold">تسجيل الدخول</Link>
            <Link href="/register" className="transition hover:text-waqf-gold">إنشاء حساب</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
