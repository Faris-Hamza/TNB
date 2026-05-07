"use client";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: ErrorProps) {
  return (
    <html>
      <body className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-xl rounded-2xl border border-red-200 bg-white/95 p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600">
              !
            </span>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-600">
                خطأ غير متوقع
              </p>
              <h1 className="text-xl font-semibold text-slate-900">
                حدثت مشكلة أثناء تحميل الصفحة
              </h1>
            </div>
          </div>

          <p className="mt-3 text-sm text-slate-600">
            برجاء المحاولة مرة أخرى. إذا استمرت المشكلة، تواصل مع الدعم التقني.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={reset}
              className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              إعادة المحاولة
            </button>
            <button
              type="button"
              onClick={() => window.location.assign("/")}
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              العودة للرئيسية
            </button>
          </div>

          {error?.digest && (
            <p className="mt-4 text-xs text-slate-400">رمز التتبع: {error.digest}</p>
          )}
        </div>
      </body>
    </html>
  );
}
