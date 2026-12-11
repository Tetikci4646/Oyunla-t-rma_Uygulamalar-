import Link from "next/link";
import { gorevleriListele, oyunculariListele } from "@/lib/gorevler";

export const dynamic = "force-dynamic";

const ZORLUK_STIL: Record<"kolay" | "orta" | "zor", string> = {
  kolay: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  orta: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  zor: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
};

export default async function GorevlerSayfasi() {
  const [gorevler, oyuncular] = await Promise.all([
    gorevleriListele(),
    oyunculariListele(),
  ]);

  return (
    <main className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
            Okuma Ödevleri ve Görevler
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Sunucu tarafında doğrulanan görev listesi (Server Component ·{" "}
            <code className="rounded bg-slate-200/70 px-1.5 py-0.5 text-xs dark:bg-slate-800">
              lib/gorevler.ts
            </code>
            )
          </p>
        </div>
        <Link
          href="/gorevler/yeni"
          className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-700"
        >
          + Yeni Görev
        </Link>
      </div>

      <ul className="grid gap-3 md:grid-cols-2">
        {gorevler.map((g) => (
          <li
            key={g.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-400">#{g.id}</span>
                  <h2 className="font-semibold text-slate-900 dark:text-white">
                    {g.baslik}
                  </h2>
                </div>
                {g.aciklama && (
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                    {g.aciklama}
                  </p>
                )}
              </div>
              <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                +{g.xp} XP
              </span>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs">
              <span
                className={`rounded-full px-2.5 py-0.5 font-semibold capitalize ${ZORLUK_STIL[g.zorluk]}`}
              >
                {g.zorluk}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-semibold ${
                  g.aktif
                    ? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    : "bg-slate-200 text-slate-500 line-through dark:bg-slate-800/60 dark:text-slate-500"
                }`}
              >
                {g.aktif ? "Aktif" : "Pasif"}
              </span>
            </div>
          </li>
        ))}
      </ul>

      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Görev Tamamlayan Okuyucular (Canlı XP &amp; Lig Durumu)
        </h2>
        {oyuncular.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Henüz tamamlanan görev yok.{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">
              POST /api/gorevler/1/tamamla
            </code>{" "}
            isteği gönderildiğinde oyuncuların toplam XP ve lig bilgisi burada görünür.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {oyuncular.map((o) => (
              <li
                key={o.oyuncu}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {o.oyuncu}
                  </span>
                  <span className="ml-2 text-xs text-slate-500">
                    ({o.tamamlananGorevSayisi} görev)
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {o.lig}
                  </span>
                  <span className="font-bold text-amber-700 dark:text-amber-400">
                    {o.toplamXp} XP
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
