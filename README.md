# TNB Calculator & History Manager

تطبيق ويب لحساب غرامات الرسم على الأراضي غير المبنية (TNB) مع إدارة مناطق التسعير، حفظ السجل، وإعداد تقارير PDF.

## المتطلبات
- Node.js 18+
- قاعدة بيانات MySQL/MariaDB

## الإعداد السريع
```bash
cp .env.example .env   # أنشئ ملف البيئة ثم حدّث القيم
npm install
npm run dev
```

### متغيرات البيئة الأساسية
- `TNB_DATABASE_URL` اتصال MySQL (مثال: `mysql://user:pass@host:3306/db`)
- `AUTH_SECRET` سر لتوقيع جلسات الدخول

## أوامر npm
- `npm run dev` تشغيل التطوير
- `npm run build` بناء الإنتاج
- `npm start` تشغيل البناء
- `npm run db:push` دفع مخطط Prisma لقاعدة البيانات
- `npm run prisma` أوامر Prisma تفاعلية

## التقنيات
- Next.js (App Router, Middleware)
- Prisma 7 مع @prisma/adapter-mariadb
- React 19
- Tailwind (كلاسات جاهزة في CSS العام)
- @react-pdf/renderer لتوليد التقارير
- XLSX لاستيراد الأسعار من ملفات Excel

## البنية السريعة
- `src/app` صفحات وواجهات (الرئيسية، السجل، الإعدادات، auth)
- `src/components` مكوّنات مشتركة مثل `NavBar`, `AuthGate`, `ResultsSection`
- `src/lib` منطق الأعمال (الحسابات، PDF، التنسيقات)
- `prisma/schema.prisma` مخطط البيانات
- `prisma.config.ts` إعداد اتصال Prisma

## تدفق الاستخدام
1) إنشاء حساب/تسجيل دخول.
2) في الإعدادات: أضف المناطق والأسعار (يدوياً أو استيراد Excel)، واحفظ معلومات الطباعة للتقارير.
3) في الصفحة الرئيسية: أدخل المساحة، سنة البدء، المنطقة الافتراضية، وأي تغييرات سنوية/تصريحات. احسب لحفظ النتيجة في السجل.
4) في السجل: اعرض التفاصيل، حدّث العنوان/الحالة، نزّل تقرير PDF (يستخدم معلومات الطباعة).

## نشر على Vercel
1) اضبط متغيرات البيئة في Vercel (`TNB_DATABASE_URL`, `AUTH_SECRET`).
2) ارفع الكود وشغّل `npm run build` (مُهيأ لتجاهل أخطاء TS أثناء البناء).
3) تأكد من أن قاعدة البيانات متاحة عبر الإنترنت.

## ملاحظات للمطورين
- الجلسات موقعة بـ HMAC عبر `AUTH_SECRET`.
- العمليات الحساسة (zones/history) محمية بالـ middleware وتتحقق من الجلسة في الـ API.
- السجل يستخدم soft delete للحذف.
- إن أردت تبديل مزود قاعدة البيانات، حدّث `prisma/schema.prisma` و`prisma.config.ts` و`src/lib/prisma.ts` ثم شغّل `npm run db:push`.

## صفحة توثيق داخلية
- يمكنك فتح `/docs` داخل التطبيق لشرح الاستخدام النهائي للمستخدمين.
