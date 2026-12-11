import { revalidatePath } from "next/cache";
import { gorevTamamla } from "@/lib/gorevler";
import { GorevTamamlaSemasi } from "@/lib/semalar";
import { dogrulamaHatasi, govdeOku, hata, idOku } from "@/lib/api";

type Baglam = { params: Promise<{ id: string }> };

// POST /api/gorevler/[id]/tamamla — gövde: { "oyuncu": "ayse" }
// XP miktarını istemci değil, yalnızca sunucudaki görev kaydı belirler.
export async function POST(request: Request, { params }: Baglam) {
  try {
    const id = idOku((await params).id);
    if (id === null) return hata(400, "Geçersiz id");

    const govde = await govdeOku(request);
    if (govde === undefined) {
      return hata(400, "İstek gövdesi geçerli JSON olmalı");
    }

    const sonuc = GorevTamamlaSemasi.safeParse(govde);
    if (!sonuc.success) return dogrulamaHatasi(sonuc.error);

    const islem = await gorevTamamla(id, sonuc.data.oyuncu);

    if (islem.durum === "bulunamadi") {
      return hata(404, "Görev bulunamadı");
    }

    if (islem.durum === "pasif") {
      return hata(409, "Pasif görev tamamlanamaz");
    }

    revalidatePath("/gorevler");
    return Response.json({
      oyuncu: islem.oyuncu,
      kazanilanXp: islem.kazanilanXp,
      toplamXp: islem.toplamXp,
      lig: islem.lig,
    });
  } catch (e) {
    console.error("Görev tamamlanamadı:", e);
    return hata(500, "Beklenmeyen bir hata oluştu");
  }
}
