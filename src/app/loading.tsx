"use client";

export default function LoadingPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white/90 p-6 text-center shadow-sm">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
        <p className="text-base font-semibold text-slate-900">جاري التحميل...</p>
        <p className="mt-2 text-sm text-slate-600">
          نُحضّر صفحتك الآن، قد يستغرق ذلك لحظات قليلة.
        </p>
      </div>
    </div>
  );
}
