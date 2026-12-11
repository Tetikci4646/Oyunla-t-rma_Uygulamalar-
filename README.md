# SayfaLigi — Oyunlaştırılmış Kitap Okuma Kulübü

Web Programlama dersi final projesi kapsamında geliştirilen, **Next.js 16 (App Router)**, **TypeScript**, **PostgreSQL (Neon)**, **Prisma ORM**, **Zod 4** ve **Tailwind CSS** tabanlı full-stack kitap okuma ve rekabet uygulamasıdır.

- **Öğrenci:** Osman Esat Bağcı (`23020021015`)
- **Çalışma Şekli:** Bireysel

## Proje Belgeleri

- **[Hafta 10 — Proje Önerisi ve Oyunlaştırma Tasarımı](./Hafta10_Proje_Onerisi.md)**
- **[Proje İlerleme ve Yol Haritası Sunumu (PDF)](./SayfaLigi_Proje_Sunumu.pdf)**

---

## Kurulum ve Yerelde Çalıştırma

1. Bağımlılıkları kurun:
   ```bash
   npm install
   ```
2. `.env.example` dosyasını referans alarak `.env.local` (ve veritabanı için `.env`) dosyasını oluşturun:
   ```env
   API_ANAHTARI=gizli-anahtar-123
   DATABASE_URL="postgresql://..."
   DIRECT_URL="postgresql://..."
   ```
   *(Not: `.env` ve `.env.local` dosyaları `.gitignore` içindedir, GitHub'a yüklenmez.)*
3. Neon PostgreSQL bağlantı adreslerini `.env` içine ekledikten sonra şemayı uygulayın ve örnek veriyi yükleyin:
   ```bash
   npx prisma migrate dev --name init
   npm run db:seed
   ```
4. Geliştirme sunucusunu başlatın:
   ```bash
   npm run dev
   ```
   Uygulama `http://localhost:3000` adresinde açılır (`http://localhost:3000/gorevler` ve `http://localhost:3000/gorevler/yeni`).

---

## Hafta 11 — Next.js Back-end Mimarisi ve REST API

Hafta 11 ders notlarına uygun olarak istekler katmanlı mimariden geçer:  
**İstemci → `proxy.ts` (API anahtarı ön kontrolü) → `route.ts` / `actions.ts` → Zod 4 (`lib/semalar.ts`) → Veri Katmanı (`lib/gorevler.ts`, `server-only`)**

### API Uçları

| Metot ve Adres | İşlev | Başarılı Yanıt | Hata Kodları |
|---|---|---|---|
| `GET /api/gorevler` | Görevleri listeler (`?zorluk=&aktif=` filtreli) | `200` | `400`, `500` |
| `POST /api/gorevler` | Yeni görev oluşturur (`x-api-anahtari` gerekli) | `201` + `Location` | `400`, `401`, `500` |
| `GET /api/gorevler/[id]` | Tek görevi getirir | `200` | `400`, `404`, `500` |
| `PATCH /api/gorevler/[id]` | Gönderilen alanları kısmi günceller (`x-api-anahtari`) | `200` | `400`, `401`, `404`, `500` |
| `DELETE /api/gorevler/[id]` | Görevi siler (`x-api-anahtari`) | `204` (gövdesiz) | `400`, `401`, `404`, `500` |
| `POST /api/gorevler/[id]/tamamla` | Görevi oyuncu adına tamamlar (`{ "oyuncu": "ayse" }`) | `200` (`{ oyuncu, kazanilanXp, toplamXp, lig }`) | `400`, `401`, `404`, `409`, `500` |

> **Güvenlik:** `POST /api/gorevler/[id]/tamamla` ucunda kazanılan XP miktarını istemci değil, yalnızca sunucudaki görev kaydı belirler. Görev yoksa `404`, pasifse `409` döner; tüm hatalar `{ "hata": { "mesaj", "ayrinti?" } }` biçimindedir.

### Hafta 11 `curl` Çıktıları ve Doğrulama Ekran Görüntüleri

- **CRUD API Testleri (`GET`, `401`, `400`, `201 + Location`, `PATCH`, `404`, `204`):**  
  ![Hafta 11 CRUD curl çıktıları](./docs/hafta11-curl-ciktilari/01-crud-testleri.png)
- **Görev Tamamlama Ucu Testleri (`POST /api/gorevler/[id]/tamamla` — `200`, `400`, `404`, `409`):**  
  ![Hafta 11 tamamlama curl çıktıları](./docs/hafta11-curl-ciktilari/02-tamamla-testleri.png)
- **`/gorevler/yeni` Formu (`useActionState` ile alan bazlı Zod hata mesajları ve değer koruma):**  
  ![Hafta 11 form doğrulama](./docs/hafta11-curl-ciktilari/03-form-dogrulama.png)
- **`/gorevler` Sayfası (Server Component + canlı oyuncu XP ve lig durumu):**  
  ![Hafta 11 görevler sayfası](./docs/hafta11-curl-ciktilari/04-gorevler-sayfasi.png)

---

## Veritabanı Tasarımı ve ER Diyagramı (Prisma — 12 İlişkili Tablo)

Veritabanı şeması [`prisma/schema.prisma`](./prisma/schema.prisma) dosyasında, örnek veri betiği ise [`prisma/seed.ts`](./prisma/seed.ts) dosyasında tanımlıdır.

```mermaid
erDiagram
    User ||--o{ Book : "ekler"
    User ||--o{ ReadingProgress : "takip eder"
    User ||--o{ Quote : "paylasir"
    User ||--o{ DiscussionTopic : "acar"
    User ||--o{ DiscussionPost : "yanitlar"
    User ||--o{ UserQuest : "tamamlar"
    User ||--o{ PointLog : "kazanir"
    User ||--o{ UserBadge : "alir"
    User }o--o{ Category : "ilgi alanlari"

    Category ||--o{ Book : "icerir"
    Category ||--o{ DiscussionTopic : "barindirir"
    Category ||--o{ Quest : "kapsar"

    Book ||--o{ ReadingProgress : "okunur"
    Book ||--o{ Quote : "alinti alir"
    Book ||--o{ DiscussionTopic : "tartisilir"
    Book ||--o{ Quest : "hedeflenir"

    DiscussionTopic ||--o{ DiscussionPost : "yanit alir"
    Quest ||--o{ UserQuest : "tamamlanir"
    Badge ||--o{ UserBadge : "verilir"

    User {
        int id PK
        string name
        string email UK
        string passwordHash
        enum role
        int totalXp
        enum league
        int streakDays
    }
    Category {
        int id PK
        string name UK
        string slug UK
    }
    Book {
        int id PK
        string title
        string author
        int totalPages
        int categoryId FK
    }
    ReadingProgress {
        int id PK
        int userId FK
        int bookId FK
        int currentPage
        boolean completed
    }
    Quote {
        int id PK
        int userId FK
        int bookId FK
        int pageNumber
        string content
    }
    DiscussionTopic {
        int id PK
        int categoryId FK
        int authorId FK
        string title
    }
    DiscussionPost {
        int id PK
        int topicId FK
        int authorId FK
        string content
    }
    Quest {
        int id PK
        string title UK
        int xpReward
        enum difficulty
        boolean isActive
    }
    UserQuest {
        int id PK
        int userId FK
        int questId FK
        datetime completedAt
    }
    PointLog {
        int id PK
        int userId FK
        enum action
        int amount
        datetime createdAt
    }
    Badge {
        int id PK
        string code UK
        string name
        enum ruleType
        int threshold
    }
    UserBadge {
        int id PK
        int userId FK
        int badgeId FK
        datetime earnedAt
    }
```

---

## Oyunlaştırma Kuralları

### Lig (Seviye) Eşikleri

| Seviye | Lig Adı | Gerekli Toplam XP |
|---|---|---|
| 1 | **Demir Ligi** | 0 – 249 XP |
| 2 | **Bronz Ligi** | 250 – 699 XP |
| 3 | **Gümüş Ligi** | 700 – 1.499 XP |
| 4 | **Altın Ligi** | 1.500 – 2.999 XP |
| 5 | **Elmas Ligi** | 3.000+ XP |

### Eylem → Puan (XP) ve Rozet Kuralları

Detaylı puan, spam koruması ve 7 otomatik rozet kuralları [Hafta10_Proje_Onerisi.md](./Hafta10_Proje_Onerisi.md) dosyasında belgelenmiştir.

---

## Proje Takvimi ve İlerleme

- [x] **Hafta 10:** Konu seçimi, hedef kullanıcı ve oyunlaştırma tasarımı ([Hafta10_Proje_Onerisi.md](./Hafta10_Proje_Onerisi.md))
- [x] **Hafta 11:** Next.js 16 Back-end (`proxy.ts`, REST CRUD + `/tamamla`, Zod 4, `server-only`, `useActionState`), `curl` çıktıları ve 12 tablolu Prisma şeması + `prisma/seed.ts` + ER diyagramı
- [ ] **Hafta 12–13:** Auth.js kimlik doğrulama, rol yetkilendirme ve veri katmanının Prisma/Neon sorgularına bağlanması
- [ ] **Hafta 14:** Yönetici paneli, liderlik tablosu, koyu tema geçişi ve Vercel canlı yayını
- [ ] **Hafta 15:** Son kontroller, tüm ekran görüntüleri ve 7 dakikalık canlı sunum

## Yapay Zekâ ve Araç Kullanımı Bildirimi

Proje planlaması, dokümantasyon düzenlemesi ve geliştirme sürecinde yapay zekâ destekli kodlama asistanından yardım alınmaktadır; eklenen tüm mimari kararlar ve kodlar gözden geçirilerek projeye uyarlanmaktadır.
