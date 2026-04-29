export default function TermsPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-waqf-sand py-10">
      <div className="mx-auto max-w-4xl rounded-2xl border border-waqf-gold/20 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-waqf-text-dark">شروط الاستخدام</h1>
        <p className="mt-2 text-sm text-waqf-green/80">يرجى قراءة الشروط التالية قبل استخدام منصة وقف رقمي.</p>

        <div className="mt-6 space-y-5 text-sm leading-7 text-waqf-text-dark">
          <section>
            <h2 className="text-base font-semibold text-waqf-green">1) نطاق الخدمة</h2>
            <p>توفر المنصة أدوات رقمية لإدارة الأوقاف، الأصول، المستفيدين، والتقارير التشغيلية والمالية.</p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-waqf-green">2) مسؤولية البيانات</h2>
            <p>المستخدم مسؤول عن دقة البيانات المدخلة، وتلتزم المنصة بحفظ السجلات وفق أفضل الممارسات التقنية.</p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-waqf-green">3) الخصوصية والامتثال</h2>
            <p>تُعالج البيانات وفق ضوابط الخصوصية المحلية، ولا يتم مشاركتها مع أطراف خارجية دون إذن نظامي.</p>
          </section>
          <section>
            <h2 className="text-base font-semibold text-waqf-green">4) أمن الحساب</h2>
            <p>يلتزم المستخدم بحماية بيانات الدخول، والإبلاغ الفوري في حال الاشتباه بأي وصول غير مصرح.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
