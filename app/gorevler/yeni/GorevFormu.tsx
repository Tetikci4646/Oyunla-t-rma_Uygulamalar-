"use client";

import { useActionState } from "react";
import { gorevEkle, type FormDurumu } from "../actions";

const baslangic: FormDurumu = {};

export default function GorevFormu() {
  const [durum, formAction, bekliyor] = useActionState(gorevEkle, baslangic);
  const h = durum.hatalar;
  const d = durum.degerler;

  return (
    <form action={formAction} className="grid gap-4">
      <label className="grid gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
        Başlık
        <input
          name="baslik"
          defaultValue={d?.baslik}
          placeholder="Örn: Haftalık 100 sayfa okuma"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        {h?.baslik && (
          <span className="text-xs font-medium text-red-600 dark:text-red-400">
            {h.baslik[0]}
          </span>
        )}
      </label>

      <label className="grid gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
        Açıklama
        <textarea
          name="aciklama"
          rows={3}
          defaultValue={d?.aciklama}
          placeholder="Okuma ödevinin kısa açıklaması..."
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        />
        {h?.aciklama && (
          <span className="text-xs font-medium text-red-600 dark:text-red-400">
            {h.aciklama[0]}
          </span>
        )}
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
          XP (5 – 500)
          <input
            name="xp"
            type="number"
            defaultValue={d?.xp}
            placeholder="50"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          {h?.xp && (
            <span className="text-xs font-medium text-red-600 dark:text-red-400">
              {h.xp[0]}
            </span>
          )}
        </label>

        <label className="grid gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
          Zorluk
          <select
            key={d?.zorluk ?? "kolay"}
            name="zorluk"
            defaultValue={d?.zorluk ?? "kolay"}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="kolay">Kolay</option>
            <option value="orta">Orta</option>
            <option value="zor">Zor</option>
          </select>
          {h?.zorluk && (
            <span className="text-xs font-medium text-red-600 dark:text-red-400">
              {h.zorluk[0]}
            </span>
          )}
        </label>
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
        <input
          key={d ? `aktif-${d.aktif}` : "aktif-init"}
          name="aktif"
          type="checkbox"
          defaultChecked={d ? d.aktif === "on" : true}
          className="h-4 w-4 rounded border-slate-300 accent-amber-600"
        />
        Aktif görev olarak yayınla
      </label>

      <button
        type="submit"
        disabled={bekliyor}
        className="mt-1 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
      >
        {bekliyor ? "Kaydediliyor…" : "Görevi ekle"}
      </button>
    </form>
  );
}
