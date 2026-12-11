"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { gorevOlustur } from "@/lib/gorevler";
import { GorevOlusturSemasi } from "@/lib/semalar";

export type FormDurumu = {
  hatalar?: Partial<Record<string, string[]>>;
  degerler?: Record<string, string>;
};

export async function gorevEkle(
  _onceki: FormDurumu,
  formData: FormData
): Promise<FormDurumu> {
  const ham = {
    baslik: String(formData.get("baslik") ?? ""),
    aciklama: String(formData.get("aciklama") ?? ""),
    xp: String(formData.get("xp") ?? ""),
    zorluk: String(formData.get("zorluk") ?? ""),
    aktif: formData.get("aktif") === "on" ? "on" : "",
  };

  const sonuc = GorevOlusturSemasi.safeParse({
    baslik: ham.baslik,
    aciklama: ham.aciklama,
    xp: ham.xp,
    zorluk: ham.zorluk,
    aktif: ham.aktif === "on",
  });

  if (!sonuc.success) {
    // Hataları ve girilen değerleri forma geri gönder (yazılanlar silinmesin)
    return {
      hatalar: z.flattenError(sonuc.error).fieldErrors,
      degerler: ham,
    };
  }

  await gorevOlustur(sonuc.data);
  revalidatePath("/gorevler");
  redirect("/gorevler");
}
