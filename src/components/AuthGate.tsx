"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type User = {
  id: string;
  email: string;
};

type AuthState =
  | { status: "loading" }
  | { status: "authenticated"; user: User }
  | { status: "unauthenticated" };

const isProtectedPath = (pathname: string) => {
  if (pathname === "/") return true;
  return (
    pathname.startsWith("/history") ||
    pathname.startsWith("/settings")
  );
};

export default function AuthGate({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [auth, setAuth] = useState<AuthState>({ status: "loading" });

  const guarded = isProtectedPath(pathname);

  useEffect(() => {
    if (!guarded) return;

    let active = true;
    const loadUser = async () => {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
          credentials: "include",
        });
        if (!active) return;
        if (!response.ok) {
          setAuth({ status: "unauthenticated" });
          return;
        }
        const data = await response.json();
        if (data?.user) {
          setAuth({ status: "authenticated", user: data.user });
        } else {
          setAuth({ status: "unauthenticated" });
        }
      } catch {
        if (active) {
          setAuth({ status: "unauthenticated" });
        }
      }
    };
    loadUser();
    return () => {
      active = false;
    };
  }, [guarded, pathname]);

  if (!guarded) {
    return <>{children}</>;
  }

  if (auth.status === "loading") {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white/90 p-6">
        <p className="text-sm text-slate-600">جار التحقق من الحساب...</p>
      </section>
    );
  }

  if (auth.status === "unauthenticated") {
    return (
      <section className="rounded-2xl border border-indigo-100 bg-white/90 p-6">
        <h1 className="text-2xl font-semibold text-slate-900">
          يرجى تسجيل الدخول
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          يجب تسجيل الدخول لاستخدام الحاسبة وإدارة السجل والإعدادات.
        </p>
        <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
          <Link
            href="/auth/login"
            className="rounded-full bg-indigo-600 px-5 py-2 text-white transition hover:bg-indigo-700"
          >
            تسجيل الدخول
          </Link>
          <Link
            href="/auth/register"
            className="rounded-full border border-slate-200 px-5 py-2 text-slate-700"
          >
            إنشاء حساب
          </Link>
        </div>
      </section>
    );
  }

  return <>{children}</>;
}
