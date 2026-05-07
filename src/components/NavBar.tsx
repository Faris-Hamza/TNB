"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

type User = {
  id: string;
  email: string;
};

const navItems = [
  { href: "/", label: "الرئيسية" },
  { href: "/history", label: "السجل" },
  { href: "/settings", label: "الإعدادات" },
];

export default function NavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
          credentials: "include",
        });
        if (!response.ok) {
          setUser(null);
          return;
        }
        const data = await response.json();
        setUser(data.user ?? null);
      } finally {
        setLoading(false);
      }
    };

    void loadUser();
  }, [pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/auth/login");
  };

  const renderLinks = () => {
    if (loading) {
      return (
        <span className="text-xs text-slate-400">جار التحقق...</span>
      );
    }

    if (!user) {
      return (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Link
            href="/auth/login"
            className="rounded-full bg-indigo-600 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            تسجيل الدخول
          </Link>
          <Link
            href="/auth/register"
            className="rounded-full border border-slate-200 px-4 py-2 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            إنشاء حساب
          </Link>
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                active
                  ? "bg-slate-900 text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={logout}
          className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          تسجيل الخروج
        </button>
      </div>
    );
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between sm:justify-end">
        <div className="hidden sm:flex">{renderLinks()}</div>
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:hidden"
          aria-expanded={menuOpen}
          aria-label="القائمة"
        >
          <span className="h-0.5 w-5 bg-slate-700" />
          <span className="h-0.5 w-5 bg-slate-700" />
          <span className="h-0.5 w-5 bg-slate-700" />
          القائمة
        </button>
      </div>

      {menuOpen && (
        <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-lg sm:hidden">
          {renderLinks()}
        </div>
      )}
    </div>
  );
}
