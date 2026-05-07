import type { Metadata } from "next";
import { Cairo, Geist_Mono } from "next/font/google";
import Script from "next/script";
import NavBar from "@/components/NavBar";
import AuthGate from "@/components/AuthGate";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "حاسبة TNB المغرب",
  description: "حساب الضريبة على الأراضي غير المبنية مع إعداد المناطق والأسعار.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body
        suppressHydrationWarning
        className={`${cairo.variable} ${geistMono.variable} min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-slate-100 text-slate-900 antialiased`}
      >
        <Script id="cleanup-injected-attrs" strategy="beforeInteractive">
          {`
            (function () {
              try {
                var ATTR = 'bis_skin_checked';
                var removeFrom = function (root) {
                  if (!root || !root.querySelectorAll) return;
                  var nodes = root.querySelectorAll('[' + ATTR + ']');
                  for (var i = 0; i < nodes.length; i += 1) {
                    nodes[i].removeAttribute(ATTR);
                  }
                };

                removeFrom(document);

                new MutationObserver(function (mutations) {
                  for (var i = 0; i < mutations.length; i += 1) {
                    var m = mutations[i];
                    if (m.type === 'attributes' && m.attributeName === ATTR) {
                      if (m.target && m.target.removeAttribute) {
                        m.target.removeAttribute(ATTR);
                      }
                      continue;
                    }
                    if (!m.addedNodes) continue;
                    for (var j = 0; j < m.addedNodes.length; j += 1) {
                      var node = m.addedNodes[j];
                      if (!node || node.nodeType !== 1) continue;
                      if (node.removeAttribute) {
                        node.removeAttribute(ATTR);
                      }
                      removeFrom(node);
                    }
                  }
                }).observe(document.documentElement, {
                  subtree: true,
                  childList: true,
                  attributes: true,
                  attributeFilter: [ATTR],
                });
              } catch (e) {}
            })();
          `}
        </Script>
        <div className="flex min-h-screen flex-col">
          <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-lg font-semibold tracking-tight">
                  حاسبة الضريبة على الأراضي غير المبنية
                </p>
                <p className="text-xs text-slate-500">
                  إعدادات المناطق والأسعار حسب السنة
                </p>
              </div>
              <NavBar />
            </div>
          </header>
          <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10">
            <AuthGate>{children}</AuthGate>
          </main>
          <footer className="border-t border-slate-200/70 bg-white/70">
            <div className="mx-auto w-full max-w-7xl px-6 py-4 text-xs text-slate-500">
              النتائج تقديرية وتحتاج للمراجعة حسب القرار المحلي.
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
