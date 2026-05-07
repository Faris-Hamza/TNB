"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type PageProps = {
  params: {
    token: string;
  };
};

export default function ResetConfirmPage({ params }: PageProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/reset/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: params.token, password }),
      });

      if (!response.ok) {
        setMessage("تعذر إعادة التعيين. تحقق من الرمز وكلمة المرور.");
        return;
      }

      setMessage("تم تحديث كلمة المرور بنجاح.");
      setTimeout(() => router.push("/auth/login"), 800);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <header className="rounded-2xl border border-indigo-100 bg-white/90 p-6 ">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-indigo-500">
          التأكيد
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">
          تعيين كلمة مرور جديدة
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          أدخل كلمة المرور الجديدة لإكمال الاسترجاع.
        </p>
      </header>

      <form
        onSubmit={submit}
        className="rounded-2xl border border-slate-200 bg-white/90 p-6"
      >
        <label className="space-y-2 text-sm font-semibold text-slate-700">
          كلمة المرور الجديدة
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm focus:border-indigo-400 focus:outline-none"
            placeholder="••••••••"
          />
        </label>

        {message && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {loading ? "جار الحفظ..." : "تحديث كلمة المرور"}
        </button>

        <div className="mt-4 text-xs text-slate-500">
          <Link href="/auth/login" className="text-indigo-600">
            العودة لتسجيل الدخول
          </Link>
        </div>
      </form>
    </div>
  );
}
