import { revalidatePath } from "next/cache";
import { gorevGetir, gorevGuncelle, gorevSil } from "@/lib/gorevler";
import { GorevGuncelleSemasi } from "@/lib/semalar";
import { dogrulamaHatasi, govdeOku, hata, idOku } from "@/lib/api";

type Baglam = { params: Promise<{ id: string }> };

// GET /api/gorevler/2
export async function GET(_request: Request, { params }: Baglam) {
  try {
    const id = idOku((await params).id);
    if (id === null) return hata(400, "Geçersiz id");

    const gorev = await gorevGetir(id);
    if (!gorev) return hata(404, "Görev bulunamadı");

    return Response.json(gorev);
  } catch (e) {
    console.error("Görev getirilemedi:", e);
    return hata(500, "Beklenmeyen bir hata oluştu");
  }
}

// PATCH /api/gorevler/2 — yalnızca gönderilen alanları günceller
export async function PATCH(request: Request, { params }: Baglam) {
  try {
    const id = idOku((await params).id);
    if (id === null) return hata(400, "Geçersiz id");

    const govde = await govdeOku(request);
    if (govde === undefined) {
      return hata(400, "İstek gövdesi geçerli JSON olmalı");
    }

    const sonuc = GorevGuncelleSemasi.safeParse(govde);
    if (!sonuc.success) return dogrulamaHatasi(sonuc.error);

    const gorev = await gorevGuncelle(id, sonuc.data);
    if (!gorev) return hata(404, "Görev bulunamadı");

    revalidatePath("/gorevler");
    return Response.json(gorev);
  } catch (e) {
    console.error("Görev güncellenemedi:", e);
    return hata(500, "Beklenmeyen bir hata oluştu");
  }
}

// DELETE /api/gorevler/2
export async function DELETE(_request: Request, { params }: Baglam) {
  try {
    const id = idOku((await params).id);
    if (id === null) return hata(400, "Geçersiz id");

    const silindi = await gorevSil(id);
    if (!silindi) return hata(404, "Görev bulunamadı");

    revalidatePath("/gorevler");
    return new Response(null, { status: 204 });
  } catch (e) {
    console.error("Görev silinemedi:", e);
    return hata(500, "Beklenmeyen bir hata oluştu");
  }
}
