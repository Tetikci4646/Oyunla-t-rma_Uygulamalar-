import * as z from "zod";

const GorevAlanlari = z.object({
  baslik: z
    .string({ error: "Başlık metin olmalı" })
    .trim()
    .min(3, "Başlık en az 3 karakter olmalı")
    .max(60, "Başlık en fazla 60 karakter olabilir"),
  aciklama: z
    .string({ error: "Açıklama metin olmalı" })
    .trim()
    .max(200, "Açıklama en fazla 200 karakter olabilir"),
  xp: z.coerce
    .number({ error: "XP bir sayı olmalı" })
    .int("XP tam sayı olmalı")
    .min(5, "XP en az 5 olmalı")
    .max(500, "XP en fazla 500 olabilir"),
  zorluk: z.enum(["kolay", "orta", "zor"], "Zorluk kolay, orta veya zor olmalı"),
  aktif: z.boolean({ error: "Aktif alanı boolean (true/false) olmalı" }),
});

// Oluştururken: açıklama ve aktif verilmezse varsayılan değer alır
export const GorevOlusturSemasi = GorevAlanlari.extend({
  aciklama: GorevAlanlari.shape.aciklama.default(""),
  aktif: GorevAlanlari.shape.aktif.default(true),
});

// Güncellerken: her alan isteğe bağlı, varsayılan yok
export const GorevGuncelleSemasi = GorevAlanlari.partial();

// Liste sorgusu: /api/gorevler?zorluk=zor&aktif=true
export const ListeSorgusu = z.object({
  zorluk: GorevAlanlari.shape.zorluk.optional(),
  aktif: z
    .enum(["true", "false"], "Aktif filtresi true veya false olmalı")
    .transform((v) => v === "true")
    .optional(),
});

// Görev tamamlama gövdesi: POST /api/gorevler/[id]/tamamla
export const GorevTamamlaSemasi = z.object({
  oyuncu: z
    .string({ error: "Oyuncu adı boş olamaz" })
    .trim()
    .min(1, "Oyuncu adı boş olamaz")
    .max(60, "Oyuncu adı en fazla 60 karakter olabilir"),
});
