import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "SayfaLigi — Oyunlaştırılmış Kitap Okuma Kulübü",
  description:
    "Sayfa bazlı alıntılar, kategori söyleşileri, okuma ödevleri ve 5 ligli rekabet sistemi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className="min-h-screen bg-[#FAF7F2] text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
        <header className="border-b border-amber-200/70 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-600 text-sm font-extrabold text-white">
                SL
              </span>
              SayfaLigi
            </Link>
            <nav className="flex items-center gap-5 text-sm font-medium">
              <Link
                href="/"
                className="text-slate-600 transition hover:text-amber-700 dark:text-slate-300 dark:hover:text-amber-400"
              >
                Ana Sayfa
              </Link>
              <Link
                href="/gorevler"
                className="text-slate-600 transition hover:text-amber-700 dark:text-slate-300 dark:hover:text-amber-400"
              >
                Okuma Ödevleri
              </Link>
              <Link
                href="/gorevler/yeni"
                className="rounded-lg bg-amber-600 px-3.5 py-2 text-white transition hover:bg-amber-700"
              >
                + Yeni Görev
              </Link>
            </nav>
          </div>
        </header>

        <div className="mx-auto max-w-5xl px-6 py-8">{children}</div>
      </body>
    </html>
  );
}
