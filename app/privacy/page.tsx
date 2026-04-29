export default function PrivacyPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-waqf-sand py-10">
      <div className="mx-auto max-w-4xl rounded-2xl border border-waqf-gold/20 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-waqf-text-dark">سياسة الخصوصية</h1>
        <p className="mt-2 text-sm text-waqf-green/80">توضح هذه السياسة طريقة جمع واستخدام وحماية البيانات داخل منصة وقف رقمي.</p>

        <div className="mt-6 space-y-5 text-sm leading-7 text-waqf-text-dark">
          <section>
            <h2 className="text-base font-semibold text-waqf-green">1) البيانات التي نجمعها</h2>
            <p>نجمع بيانات الحساب الأساسية وبيانات التشغيل اللازمة لإدارة الأوقاف، مثل الأصول والمستفيدين والتقارير.</p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-waqf-green">2) استخدام البيانات</h2>
            <p>تُستخدم البيانات لتحسين تجربة الإدارة، إصدار التقارير، ودعم القرارات التشغيلية والرقابية.</p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-waqf-green">3) حماية المعلومات</h2>
            <p>نطبق ضوابط أمنية مناسبة لحماية الحسابات والبيانات من الوصول غير المصرح به.</p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-waqf-green">4) حقوق المستخدم</h2>
            <p>يحق للمستخدم طلب تحديث بياناته أو تصحيحها وفق الضوابط النظامية المعمول بها.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
