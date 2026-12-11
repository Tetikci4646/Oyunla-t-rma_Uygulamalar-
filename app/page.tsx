import Link from "next/link";

const LIGLER = [
  { ad: "Demir Ligi", aralik: "0 – 249 XP", renk: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200" },
  { ad: "Bronz Ligi", aralik: "250 – 699 XP", renk: "bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300" },
  { ad: "Gümüş Ligi", aralik: "700 – 1.499 XP", renk: "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300" },
  { ad: "Altın Ligi", aralik: "1.500 – 2.999 XP", renk: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300" },
  { ad: "Elmas Ligi", aralik: "3.000+ XP", renk: "bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300" },
];

export default function HomePage() {
  return (
    <main className="space-y-8">
      <section className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-8 text-white shadow-sm">
        <span className="inline-block rounded-full border border-amber-400/40 bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300">
          Hafta 11 · Next.js 16 Back-end &amp; Prisma Veritabanı Altyapısı
        </span>
        <h1 className="mt-4 font-serif text-3xl font-bold sm:text-4xl">
          SayfaLigi — Oyunlaştırılmış Kitap Okuma Kulübü
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          Okuma ödevlerini tamamla, sayfa sayfa alıntılarını paylaş, ilgi alanlarına göre
          yazılı söyleşilere katıl ve sunucu tarafında doğrulanan XP ile Demir&apos;den
          Elmas&apos;a yüksel.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/gorevler"
            className="rounded-lg bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-500"
          >
            Okuma Ödevlerini Gör
          </Link>
          <Link
            href="/gorevler/yeni"
            className="rounded-lg border border-slate-600 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-slate-800"
          >
            + Yeni Görev Oluştur (Server Action)
          </Link>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          5 Kademeli Lig Sistemi
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {LIGLER.map((lig) => (
            <div
              key={lig.ad}
              className={`rounded-xl border border-black/5 p-4 ${lig.renk}`}
            >
              <div className="text-sm font-bold">{lig.ad}</div>
              <div className="mt-1 text-xs opacity-80">{lig.aralik}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Hafta 11 REST API Uçları
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Yazma istekleri (POST, PATCH, DELETE) <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">proxy.ts</code> tarafından{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">x-api-anahtari</code> başlığıyla korunur; tüm girdiler Zod 4 ile doğrulanır.
        </p>
        <div className="mt-4 grid gap-2 font-mono text-xs sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/70">
            <span className="font-bold text-emerald-700 dark:text-emerald-400">GET</span>{" "}
            /api/gorevler?zorluk=zor&amp;aktif=true
          </div>
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/70">
            <span className="font-bold text-amber-700 dark:text-amber-400">POST</span>{" "}
            /api/gorevler
          </div>
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/70">
            <span className="font-bold text-emerald-700 dark:text-emerald-400">GET</span>{" "}
            /api/gorevler/[id]
          </div>
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/70">
            <span className="font-bold text-blue-700 dark:text-blue-400">PATCH</span>{" "}
            /api/gorevler/[id]
          </div>
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/70">
            <span className="font-bold text-rose-700 dark:text-rose-400">DELETE</span>{" "}
            /api/gorevler/[id]
          </div>
          <div className="rounded-lg bg-amber-50 p-3 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:ring-amber-800">
            <span className="font-bold text-amber-800 dark:text-amber-300">POST</span>{" "}
            /api/gorevler/[id]/tamamla
          </div>
        </div>
      </section>
    </main>
  );
}
