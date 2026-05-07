"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

export default function ResetRequestPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    setResetToken(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/reset/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        setMessage("تعذر إرسال الطلب. تحقق من البريد.");
        return;
      }

      const data = (await response.json()) as { resetToken?: string };
      setResetToken(data.resetToken ?? null);
      setMessage("إذا كان البريد موجوداً سيتم إرسال رابط إعادة التعيين.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <header className="rounded-2xl border border-indigo-100 bg-white/90 p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-indigo-500">
          الاسترجاع
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">
          إعادة تعيين كلمة المرور
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          أدخل بريدك الإلكتروني لإرسال رابط إعادة التعيين.
        </p>
      </header>

      <form
        onSubmit={submit}
        className="rounded-2xl border border-slate-200 bg-white/90 p-6"
      >
        <div className="flex flex-col gap-1">
          <label className="space-y-2 text-sm font-semibold text-slate-700"> البريد الإلكتروني</label>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm focus:border-indigo-400 focus:outline-none"
            placeholder="name@example.com"
          />
        </div>
        

        {message && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            {message}
          </div>
        )}

        {resetToken && (
          <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-700">
            رمز إعادة التعيين (للتجربة):{" "}
            <Link
              href={`/auth/reset/${resetToken}`}
              className="font-semibold underline"
            >
              فتح صفحة التعيين
            </Link>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {loading ? "جار الإرسال..." : "إرسال الرابط"}
        </button>

        <div className="mt-4 text-xs text-slate-500">
          تذكرت كلمة المرور؟{" "}
          <Link href="/auth/login" className="text-indigo-600">
            تسجيل الدخول
          </Link>
        </div>
      </form>
    </div>
  );
}
