import "server-only";

export interface Gorev {
  id: number;
  baslik: string;
  aciklama: string;
  xp: number;
  zorluk: "kolay" | "orta" | "zor";
  aktif: boolean;
}

export interface OyuncuPuani {
  oyuncu: string;
  toplamXp: number;
  lig: string;
  tamamlananGorevSayisi: number;
}

export function ligHesapla(toplamXp: number): string {
  if (toplamXp >= 3000) return "Elmas Ligi";
  if (toplamXp >= 1500) return "Altın Ligi";
  if (toplamXp >= 700) return "Gümüş Ligi";
  if (toplamXp >= 250) return "Bronz Ligi";
  return "Demir Ligi";
}

// Hafta 11 ders notuna uygun olarak şimdilik bellekte tutulur;
// üretim derlemesinde Route Handler'lar ve sayfalar aynı veriyi görsün diye globalThis kullanılır.
// Hafta 12-13'te bu fonksiyonların içi Prisma/PostgreSQL (Neon) sorgularına bağlanacaktır.
const depo = globalThis as unknown as {
  gorevler?: Gorev[];
  sonId?: number;
  oyuncuPuanlari?: Record<string, OyuncuPuani>;
};

depo.gorevler ??= [
  {
    id: 1,
    baslik: "İlk 25 sayfa",
    aciklama: "Seçtiğin kitapta ilk kez en az 25 sayfa ilerleme kaydet.",
    xp: 25,
    zorluk: "kolay",
    aktif: true,
  },
  {
    id: 2,
    baslik: "Bilim Kurgu maratonu",
    aciklama: "Bilim Kurgu kategorisinde bir kitap bitir ve 2 sayfa alıntısı paylaş.",
    xp: 150,
    zorluk: "zor",
    aktif: true,
  },
];
depo.sonId ??= 2;
depo.oyuncuPuanlari ??= {};

const gorevler = depo.gorevler;
const oyuncuPuanlari = depo.oyuncuPuanlari;

export async function gorevleriListele(
  filtre: { zorluk?: Gorev["zorluk"]; aktif?: boolean } = {}
) {
  return gorevler.filter(
    (g) =>
      (filtre.zorluk === undefined || g.zorluk === filtre.zorluk) &&
      (filtre.aktif === undefined || g.aktif === filtre.aktif)
  );
}

export async function gorevGetir(id: number) {
  return gorevler.find((g) => g.id === id);
}

export async function gorevOlustur(veri: Omit<Gorev, "id">) {
  depo.sonId = (depo.sonId ?? 0) + 1;
  const yeni: Gorev = { id: depo.sonId, ...veri };
  gorevler.push(yeni);
  return yeni;
}

export async function gorevGuncelle(
  id: number,
  degisiklik: Partial<Omit<Gorev, "id">>
) {
  const gorev = gorevler.find((g) => g.id === id);
  if (!gorev) return undefined;
  Object.assign(gorev, degisiklik);
  return gorev;
}

export async function gorevSil(id: number) {
  const sira = gorevler.findIndex((g) => g.id === id);
  if (sira === -1) return false;
  gorevler.splice(sira, 1);
  return true;
}

export async function gorevTamamla(id: number, oyuncu: string) {
  const gorev = gorevler.find((g) => g.id === id);
  if (!gorev) return { durum: "bulunamadi" as const };
  if (!gorev.aktif) return { durum: "pasif" as const };

  // XP miktarını istemci değil, yalnızca sunucudaki görev kaydı belirler.
  const kazanilanXp = gorev.xp;
  const anahtar = oyuncu.toLocaleLowerCase("tr-TR");
  const mevcut = oyuncuPuanlari[anahtar];
  const yeniToplamXp = (mevcut?.toplamXp ?? 0) + kazanilanXp;
  const lig = ligHesapla(yeniToplamXp);

  oyuncuPuanlari[anahtar] = {
    oyuncu: mevcut?.oyuncu ?? oyuncu,
    toplamXp: yeniToplamXp,
    lig,
    tamamlananGorevSayisi: (mevcut?.tamamlananGorevSayisi ?? 0) + 1,
  };

  return {
    durum: "tamamlandi" as const,
    oyuncu,
    kazanilanXp,
    toplamXp: yeniToplamXp,
    lig,
  };
}

export async function oyunculariListele(): Promise<OyuncuPuani[]> {
  return Object.values(oyuncuPuanlari).sort((a, b) => b.toplamXp - a.toplamXp);
}
