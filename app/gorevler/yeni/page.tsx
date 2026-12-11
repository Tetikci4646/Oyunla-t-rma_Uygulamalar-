import Link from "next/link";
import GorevFormu from "./GorevFormu";

export default function YeniGorevSayfasi() {
  return (
    <main className="mx-auto max-w-lg space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
            Yeni Okuma Görevi
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Server Action + Zod 4 doğrulama + <code className="text-xs">useActionState</code>
          </p>
        </div>
        <Link
          href="/gorevler"
          className="text-sm font-medium text-amber-700 hover:underline dark:text-amber-400"
        >
          ← Listeye dön
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <GorevFormu />
      </div>
    </main>
  );
}
