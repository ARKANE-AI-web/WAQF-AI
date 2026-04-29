import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div className="space-y-4" dir="rtl">
      <h1 className="text-2xl font-bold text-waqf-text-dark">الإعدادات</h1>

      <Card className="max-w-3xl">
        <CardTitle>تفضيلات الحساب</CardTitle>
        <CardDescription className="mb-4">إدارة إعدادات الواجهة والإشعارات وخيارات الأمان.</CardDescription>

        <div className="space-y-3 text-sm text-waqf-text-dark">
          <div className="rounded-xl border border-waqf-gold/20 bg-waqf-sand/50 px-4 py-3">
            <p className="font-semibold text-waqf-green">اللغة</p>
            <p>العربية (RTL)</p>
          </div>
          <div className="rounded-xl border border-waqf-gold/20 bg-waqf-sand/50 px-4 py-3">
            <p className="font-semibold text-waqf-green">الإشعارات</p>
            <p>مفعلة للبريد الإلكتروني والتنبيهات داخل النظام</p>
          </div>
          <div className="rounded-xl border border-waqf-gold/20 bg-waqf-sand/50 px-4 py-3">
            <p className="font-semibold text-waqf-green">الأمان</p>
            <p>ينصح بتغيير كلمة المرور دوريًا وتفعيل سياسات الجلسة الآمنة</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
