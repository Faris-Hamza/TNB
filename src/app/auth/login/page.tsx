"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        setError("فشل التحقق من بيانات الدخول.");
        return;
      }

      const nextPath = searchParams.get("next") || "/";
      window.location.href = nextPath;
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <header className="rounded-2xl border border-indigo-100 bg-white/90 p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-indigo-500">
          الدخول
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">
          تسجيل الدخول
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          أدخل بريدك الإلكتروني وكلمة المرور للمتابعة إلى الحاسبة.
        </p>
      </header>

      <form
        onSubmit={submit}
        className="rounded-2xl border border-slate-200 bg-white/90 p-6"
      >
        <div className="space-y-4">
          <div className="flex flex-col gap-1">
            <label className="space-y-2 text-sm font-semibold text-slate-700">
              البريد الإلكتروني
            </label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm focus:border-indigo-400 focus:outline-none"
              placeholder="name@example.com"
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="space-y-2 text-sm font-semibold text-slate-700">
              كلمة المرور
            </label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm focus:border-indigo-400 focus:outline-none"
              placeholder="••••••••"
              required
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
          {loading ? "يتم تسجيل الدخول..." : "دخول"}
        </button>

        <div className="mt-4 flex flex-wrap justify-between text-xs text-slate-500">
          <Link href="/auth/register" className="text-indigo-600">
            إنشاء حساب جديد
          </Link>
          <Link href="/auth/reset" className="text-indigo-600">
            نسيت كلمة المرور؟
          </Link>
        </div>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white/90 p-6 text-sm text-slate-600">
          جاري تحميل صفحة الدخول...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
