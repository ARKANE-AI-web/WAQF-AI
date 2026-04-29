export default function ContactPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-waqf-sand py-10">
      <div className="mx-auto max-w-4xl rounded-2xl border border-waqf-gold/20 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-waqf-text-dark">تواصل معنا</h1>
        <p className="mt-2 text-sm text-waqf-green/80">فريق وقف رقمي جاهز لدعمك في الإعداد، التشغيل، والتطوير المؤسسي.</p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-waqf-gold/20 bg-waqf-sand/50 p-4">
            <p className="text-sm font-semibold text-waqf-green">البريد الإلكتروني</p>
            <p className="mt-1 text-sm text-waqf-text-dark">support@waqf-digital.sa</p>
          </div>
          <div className="rounded-xl border border-waqf-gold/20 bg-waqf-sand/50 p-4">
            <p className="text-sm font-semibold text-waqf-green">الهاتف</p>
            <p className="mt-1 text-sm text-waqf-text-dark">+966 11 000 0000</p>
          </div>
          <div className="rounded-xl border border-waqf-gold/20 bg-waqf-sand/50 p-4">
            <p className="text-sm font-semibold text-waqf-green">ساعات العمل</p>
            <p className="mt-1 text-sm text-waqf-text-dark">الأحد - الخميس | 9:00 ص - 5:00 م</p>
          </div>
          <div className="rounded-xl border border-waqf-gold/20 bg-waqf-sand/50 p-4">
            <p className="text-sm font-semibold text-waqf-green">العنوان</p>
            <p className="mt-1 text-sm text-waqf-text-dark">الرياض - المملكة العربية السعودية</p>
          </div>
        </div>
      </div>
    </main>
  );
}
