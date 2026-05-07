"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (response.status === 409) {
        setError("البريد الإلكتروني مستخدم مسبقاً.");
        return;
      }

      if (!response.ok) {
        setError("تعذر إنشاء الحساب. تأكد من البيانات.");
        return;
      }

      window.location.href = "/";
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <header className="rounded-2xl border border-indigo-100 bg-white/90 p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-indigo-500">
          التسجيل
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">
          إنشاء حساب جديد
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          أنشئ حساباً لإدارة الإعدادات وحفظ السجل.
        </p>
      </header>

      <form
        onSubmit={submit}
        className="rounded-2xl border border-slate-200 bg-white/90 p-6"
      >
        <div className="space-y-4">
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

          <div className="flex flex-col gap-1">
            <label className="space-y-2 text-sm font-semibold text-slate-700">كلمة المرور (8 أحرف على الأقل)</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm focus:border-indigo-400 focus:outline-none"
              placeholder="••••••••"
            />

          </div>


        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {loading ? "جار التحميل..." : "إنشاء حساب"}
        </button>

        <div className="mt-4 text-xs text-slate-500">
          لديك حساب؟{" "}
          <Link href="/auth/login" className="text-indigo-600">
            تسجيل الدخول
          </Link>
        </div>
      </form>
    </div>
  );
}
