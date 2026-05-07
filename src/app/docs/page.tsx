"use client";

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-2 sm:px-0">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500">
          دليل الاستخدام
        </p>
        <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">
          كيفية استخدام حاسبة TNB
        </h1>
        <p className="text-sm text-slate-600">
          خطوات سريعة لاستخدام التطبيق لحساب الغرامات، إدارة المناطق، وتنزيل التقارير.
        </p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white/90 p-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">١) إنشاء حساب أو تسجيل الدخول</h2>
        <p className="text-sm text-slate-600">
          استخدم صفحات الدخول/التسجيل. بعد نجاح الدخول ستحصل على جلسة موقعة تحفظ في المتصفح.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/90 p-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">٢) إعداد المناطق والأسعار</h2>
        <ul className="list-disc space-y-2 pr-4 text-sm text-slate-600">
          <li>من صفحة الإعدادات أضف المناطق يدوياً أو استورد من ملف Excel.</li>
          <li>لكل منطقة أضف/عدّل الأسعار لكل سنة بدء.</li>
          <li>احفظ معلومات الطباعة (البلدية، العنوان، الهاتف، ملاحظة التذييل) لتظهر في التقارير.</li>
        </ul>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/90 p-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">٣) إجراء الحساب</h2>
        <ul className="list-disc space-y-2 pr-4 text-sm text-slate-600">
          <li>من الصفحة الرئيسية أدخل المساحة (م²)، سنة البدء، وحدد المنطقة الافتراضية.</li>
          <li>يمكنك تغيير المنطقة لكل سنة أو الإشارة إلى وجود تصريح ضريبي.</li>
          <li>اضغط “احسب الضريبة” لعرض النتائج. يتم حفظ العملية تلقائياً في السجل.</li>
        </ul>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/90 p-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">٤) السجل والتقارير</h2>
        <ul className="list-disc space-y-2 pr-4 text-sm text-slate-600">
          <li>من صفحة السجل يمكنك تعديل العنوان/الحالة أو حذف السجل (حذف ناعم).</li>
          <li>افتح التفاصيل لمراجعة الحساب وتحمّل تقرير PDF. يعتمد الترويسة/التذييل على إعدادات الطباعة.</li>
        </ul>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white/90 p-6 space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">ملاحظات تقنية سريعة</h2>
        <ul className="list-disc space-y-2 pr-4 text-sm text-slate-600">
          <li>التطبيق يعمل على MySQL/MariaDB عبر Prisma.</li>
          <li>جلسات الدخول تُوقّع باستخدام متغير البيئة <code>AUTH_SECRET</code>.</li>
          <li>الحذف في السجل يتم كحذف ناعم (status = Deleted).</li>
        </ul>
      </section>
    </div>
  );
}
