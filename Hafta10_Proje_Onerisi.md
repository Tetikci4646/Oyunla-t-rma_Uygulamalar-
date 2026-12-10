# Hafta 10 — Proje Önerisi ve Oyunlaştırma Tasarımı

**Proje Adı:** SayfaLigi — Oyunlaştırılmış Kitap Okuma Kulübü  
**Öğrenci:** Osman Esat Bağcı (`23020021015`)  
**Çalışma Şekli:** Bireysel  
**Teknoloji Yığını:** Next.js (App Router), TypeScript, PostgreSQL (Neon), Prisma ORM, Auth.js (NextAuth), Tailwind CSS, Vercel  

---

## 1. Projenin Amacı, Oyunlaştırılan Etkinlik ve Hedef Kullanıcı

- **Oyunlaştırılan Etkinlik:** Düzenli kitap okuma, kitapları sayfa bazında takip etme, etkilenilen sayfalara alıntı ve not bırakma, ilgi alanlarına göre diğer okuyucularla yazılı söyleşiler yapma ve yönetici tarafından tanımlanan okuma ödevlerini tamamlama.
- **Hedef Kullanıcı:** Düzenli okuma alışkanlığı kazanmak, okuduğu kitaplardan iz bırakmak ve aynı ilgi alanındaki okuyucularla etkileşimli, motive edici bir rekabet ortamında bulunmak isteyen üniversite öğrencileri ve genç yetişkin okuyucular.
- **Uygulama Modeli:**
  - **Kitap Kataloğu ve Öneriler:** Yönetici ve okuyucular tarafından sisteme eklenen kitaplar (başlık, yazar, tür, toplam sayfa sayısı, kapak görseli, özet) üzerinden kullanıcının ilgi alanlarına göre kitap önerileri sunulur.
  - **Sayfa Sayfa Alıntılar:** Okuyucular okudukları kitapta kaldıkları sayfayı günceller; etkilendikleri tam sayfa numarasına özel alıntı ve kısa değerlendirme bırakır. Diğer kullanıcılar aynı sayfadaki alıntıları keşfedebilir.
  - **İlgi Alanına Göre Yazılı Söyleşi:** Kategorilere (Edebiyat, Bilim Kurgu, Tarih, Felsefe, Psikoloji vb.) ayrılmış yazılı söyleşi alanlarında okuyucular konu açıp fikir alışverişi yapar.
  - **Ödevler ve Lig Sistemi:** Yöneticinin belirlediği süreli okuma ödevleri ve günlük aktivitelerle kazanılan XP sayesinde kullanıcılar **Demir, Bronz, Gümüş, Altın ve Elmas** liglerine ayrılır ve kendi ligindeki okuyucularla yarışır.

---

## 2. Seçilen Oyunlaştırma Ögeleri

### Zorunlu Ögeler (4/4)
1. **Puan (XP):** Her okuma, alıntı, söyleşi ve ödev tamamlama eylemi sunucu kurallarına göre XP kazandırır; tüm hareketler `PointLog` tablosunda geçmiş olarak tutulur.
2. **Seviye / Lig Sistemi (5 Lig):** Toplam XP'ye göre 5 lig (Demir → Elmas) tanımlıdır. Oyuncu profilinde mevcut lig ve bir sonraki lige kalan puan görünür.
3. **Rozet / Başarım (7 Rozet):** Her eylem sonrasında kazanma koşulları sunucu tarafından otomatik kontrol edilir.
4. **Liderlik Tablosu:** **Haftalık** ve **Tüm Zamanlar** olmak üzere en az iki zaman aralığında, ayrıca **Genel** ve **Kendi Ligim** filtreleriyle sıralama sunar.

### Seçmeli Ögeler (4 Seçmeli — Asgari 2)
1. **Görevler / Meydan Okumalar (Okuma Ödevleri):** Yönetici panelinden eklenen süreli ve ödüllü kitap/kategori ödevleri.
2. **İlerleme Çubuğu:** Profilde sonraki lige ilerleme, her kitapta okuma yüzdesi ve aktif ödevlerde tamamlanma çubukları.
3. **Günlük Seri (Streak):** Art arda aktivite yapılan gün sayısı; bir gün ara verildiğinde otomatik sıfırlanır.
4. **Anlık Bildirim / Geri Bildirim:** Puan kazanma, rozet açma ve lig atlama anlarında ekranda anlık görsel bildirim (toast).

---

## 3. İlk Puan (XP), Lig ve Rozet Kuralları

> **Sunucu Güvenliği İlkesi:** Tüm puan, lig, seri, ödev ve rozet hesaplamaları yalnızca **sunucuda** (Server Action / Route Handler) yapılır. İstemci yalnızca kullanıcı eylemini gönderir; girdiler `Zod` ile doğrulanır ve günlük üst sınırlar sunucuda denetlenir.

### A. Eylem → Puan (XP) Kuralları

| Eylem | Puan (XP) | Sunucu Kuralı / Kötüye Kullanım Koruması |
|---|---|---|
| Sayfa ilerlemesi kaydetme | **+1 XP / sayfa** (10 sayfa = 10 XP) | Sadece artan sayfa farkı hesaplanır; geri alıp tekrar girme puan vermez. Günlük en fazla +200 XP. |
| Kitap bitirme | **+100 XP** | `currentPage === totalPages` olduğunda her kitap için tek seferlik verilir. |
| Sayfa numaralı alıntı paylaşma | **+25 XP** | En az 20 karakter; aynı kitapta günde en fazla 3 alıntı puan getirir. |
| Yazılı söyleşi konusu açma | **+20 XP** | En az 30 karakter; günde en fazla 2 konu puan getirir. |
| Yazılı söyleşiye yanıt yazma | **+15 XP** | En az 15 karakter; günde en fazla 5 yanıt puan getirir. |
| Günlük seri (Streak) bonusu | **+15 XP** | Art arda günlerde ilk eylemde günde 1 kez eklenir. |
| Yönetici okuma ödevini tamamlama | **+50 – +250 XP** | Ödevin süresi dolmadan hedef koşul sunucuda doğrulandığında tek seferlik verilir. |

### B. Lig (Seviye) Eşikleri

| Seviye | Lig Adı | Gerekli Toplam XP |
|---|---|---|
| 1 | **Demir Ligi** | 0 – 249 XP |
| 2 | **Bronz Ligi** | 250 – 699 XP |
| 3 | **Gümüş Ligi** | 700 – 1.499 XP |
| 4 | **Altın Ligi** | 1.500 – 2.999 XP |
| 5 | **Elmas Ligi** | 3.000+ XP |

### C. İlk Rozetler ve Otomatik Koşulları

| Rozet Adı | Otomatik Kazanma Koşulu (Sunucu Kontrolü) |
|---|---|
| **İlk Sayfa** | İlk kez en az 10 sayfalık okuma ilerlemesi kaydetmek. |
| **İlk Alıntı** | Bir kitabın herhangi bir sayfasına ilk alıntıyı bırakmak. |
| **Alıntı Koleksiyoneri** | Toplam **5** adet sayfa numaralı alıntı paylaşmak. |
| **Söyleşi Katılımcısı** | Yazılı söyleşi odalarında toplam **3** konu veya yanıt paylaşmak. |
| **Kitap Kurdu** | En az **1** kitabı son sayfasına kadar tamamlamak. |
| **Tür Gezgini** | En az **3 farklı kategoride** okuma veya alıntı etkinliği yapmak. |
| **İstikrarlı Okur** | **3 gün** üst üste günlük okuma serisine ulaşmak. |

---

## 4. Planlanan Veritabanı Özeti (Hafta 11 Hazırlığı)

İlişkisel PostgreSQL şeması Prisma ORM ile yönetilecek ve 12 ilişkili tablodan oluşacaktır:  
`User`, `Category`, `Book`, `ReadingProgress`, `Quote`, `DiscussionTopic`, `DiscussionPost`, `Quest`, `UserQuest`, `PointLog`, `Badge`, `UserBadge`.  
Yönetici paneli üzerinden kitap, rozet ve süreli okuma ödevleri (CRUD) yönetilecektir.
