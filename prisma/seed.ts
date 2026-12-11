import { PrismaClient, Role, League, Difficulty, QuestTargetType, BadgeRuleType, PointAction } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("SayfaLigi örnek verileri yükleniyor...");

  // 1. Kategoriler
  const kategoriVerileri = [
    { name: "Edebiyat", slug: "edebiyat", description: "Klasik ve çağdaş romanlar, öyküler ve denemeler." },
    { name: "Bilim Kurgu", slug: "bilim-kurgu", description: "Gelecek kurguları, distopyalar ve uzay operaları." },
    { name: "Felsefe", slug: "felsefe", description: "Düşünce tarihi, etik, varoluşçuluk ve mantık." },
    { name: "Tarih", slug: "tarih", description: "Dünya tarihi, uygarlıklar ve biyografiler." },
    { name: "Psikoloji", slug: "psikoloji", description: "İnsan davranışları, bilişsel bilimler ve kişisel farkındalık." },
    { name: "Kişisel Gelişim", slug: "kisisel-gelisim", description: "Alışkanlık inşası, odaklanma ve verimlilik." },
  ];

  const kategoriler = new Map<string, number>();
  for (const k of kategoriVerileri) {
    const kayit = await prisma.category.upsert({
      where: { slug: k.slug },
      update: { name: k.name, description: k.description },
      create: k,
    });
    kategoriler.set(k.slug, kayit.id);
  }

  // 2. Demo Kullanıcılar (1 Yönetici + 2 Oyuncu)
  const adminHash = await bcrypt.hash("Admin123!", 10);
  const oyuncuHash = await bcrypt.hash("Oyuncu123!", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@sayfaligi.com" },
    update: {},
    create: {
      name: "Osman Esat Bağcı (Yönetici)",
      email: "admin@sayfaligi.com",
      passwordHash: adminHash,
      role: Role.ADMIN,
      totalXp: 1650,
      league: League.ALTIN,
      streakDays: 7,
      lastActivityAt: new Date(),
    },
  });

  const ayse = await prisma.user.upsert({
    where: { email: "ayse@sayfaligi.com" },
    update: {},
    create: {
      name: "Ayşe Yılmaz",
      email: "ayse@sayfaligi.com",
      passwordHash: oyuncuHash,
      role: Role.PLAYER,
      totalXp: 320,
      league: League.BRONZ,
      streakDays: 3,
      lastActivityAt: new Date(),
      interests: {
        connect: [
          { slug: "bilim-kurgu" },
          { slug: "edebiyat" },
          { slug: "felsefe" },
        ],
      },
    },
  });

  const kerem = await prisma.user.upsert({
    where: { email: "kerem@sayfaligi.com" },
    update: {},
    create: {
      name: "Kerem Demir",
      email: "kerem@sayfaligi.com",
      passwordHash: oyuncuHash,
      role: Role.PLAYER,
      totalXp: 110,
      league: League.DEMIR,
      streakDays: 1,
      lastActivityAt: new Date(),
      interests: {
        connect: [{ slug: "tarih" }, { slug: "psikoloji" }],
      },
    },
  });

  // 3. Kitaplar
  const kitapVerileri = [
    {
      title: "Dune",
      author: "Frank Herbert",
      totalPages: 712,
      summary: "Arrakis çöl gezegeninde güç, ekoloji ve kader mücadelesini anlatan bilim kurgu başyapıtı.",
      isRecommended: true,
      slug: "bilim-kurgu",
    },
    {
      title: "1984",
      author: "George Orwell",
      totalPages: 352,
      summary: "Gözetim toplumu ve düşünce özgürlüğü üzerine klasik distopya.",
      isRecommended: true,
      slug: "bilim-kurgu",
    },
    {
      title: "Suç ve Ceza",
      author: "Fyodor Dostoyevski",
      totalPages: 687,
      summary: "Raskolnikov'un vicdan, ahlak ve adaletle yüzleşmesini işleyen edebiyat klasiği.",
      isRecommended: true,
      slug: "edebiyat",
    },
    {
      title: "Sofie'nin Dünyası",
      author: "Jostein Gaarder",
      totalPages: 592,
      summary: "Felsefe tarihini sürükleyici bir roman kurgusuyla keşfeden başucu eseri.",
      isRecommended: true,
      slug: "felsefe",
    },
    {
      title: "Sapiens",
      author: "Yuval Noah Harari",
      totalPages: 412,
      summary: "İnsan türünün bilişsel, tarımsal ve bilimsel devrimler boyunca kısa tarihi.",
      isRecommended: false,
      slug: "tarih",
    },
    {
      title: "Atomik Alışkanlıklar",
      author: "James Clear",
      totalPages: 320,
      summary: "Küçük günlük değişimlerin büyük sonuçlara nasıl dönüştüğünü anlatan pratik rehber.",
      isRecommended: true,
      slug: "kisisel-gelisim",
    },
  ];

  const kitaplar = new Map<string, number>();
  for (const k of kitapVerileri) {
    const mevcut = await prisma.book.findFirst({
      where: { title: k.title, author: k.author },
    });
    if (mevcut) {
      kitaplar.set(k.title, mevcut.id);
    } else {
      const yeniKitap = await prisma.book.create({
        data: {
          title: k.title,
          author: k.author,
          totalPages: k.totalPages,
          summary: k.summary,
          isRecommended: k.isRecommended,
          categoryId: kategoriler.get(k.slug)!,
          addedById: admin.id,
        },
      });
      kitaplar.set(k.title, yeniKitap.id);
    }
  }

  // 4. Rozetler (Hafta 10 kurallar tablosundaki 7 rozet)
  const rozetVerileri = [
    {
      code: "ILK_SAYFA",
      name: "İlk Sayfa",
      description: "İlk kez en az 10 sayfalık okuma ilerlemesi kaydet.",
      icon: "book-open",
      ruleType: BadgeRuleType.TOTAL_PAGES,
      threshold: 10,
    },
    {
      code: "ILK_ALINTI",
      name: "İlk Alıntı",
      description: "Bir kitabın herhangi bir sayfasına ilk alıntını bırak.",
      icon: "quote",
      ruleType: BadgeRuleType.TOTAL_QUOTES,
      threshold: 1,
    },
    {
      code: "ALINTI_KOLEKSIYONERI",
      name: "Alıntı Koleksiyoneri",
      description: "Toplam 5 adet sayfa numaralı alıntı paylaş.",
      icon: "bookmark",
      ruleType: BadgeRuleType.TOTAL_QUOTES,
      threshold: 5,
    },
    {
      code: "SOYLESI_KATILIMCISI",
      name: "Söyleşi Katılımcısı",
      description: "Yazılı söyleşi odalarında toplam 3 konu veya yanıt paylaş.",
      icon: "message-square",
      ruleType: BadgeRuleType.TOTAL_DISCUSSIONS,
      threshold: 3,
    },
    {
      code: "KITAP_KURDU",
      name: "Kitap Kurdu",
      description: "En az 1 kitabı son sayfasına kadar tamamla.",
      icon: "trophy",
      ruleType: BadgeRuleType.FINISHED_BOOKS,
      threshold: 1,
    },
    {
      code: "TUR_GEZGINI",
      name: "Tür Gezgini",
      description: "En az 3 farklı kategoride okuma veya alıntı etkinliği yap.",
      icon: "compass",
      ruleType: BadgeRuleType.DISTINCT_CATEGORIES,
      threshold: 3,
    },
    {
      code: "ISTIKRARLI_OKUR",
      name: "İstikrarlı Okur",
      description: "3 gün üst üste günlük okuma serisine ulaş.",
      icon: "flame",
      ruleType: BadgeRuleType.STREAK_DAYS,
      threshold: 3,
    },
  ];

  const rozetler = new Map<string, number>();
  for (const r of rozetVerileri) {
    const kayit = await prisma.badge.upsert({
      where: { code: r.code },
      update: { name: r.name, description: r.description, threshold: r.threshold },
      create: r,
    });
    rozetler.set(r.code, kayit.id);
  }

  // 5. Okuma Ödevleri / Görevler
  const gelecekHafta = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const gorevVerileri = [
    {
      title: "İlk 25 sayfa",
      description: "Seçtiğin kitapta ilk kez en az 25 sayfa ilerleme kaydet.",
      xpReward: 25,
      difficulty: Difficulty.KOLAY,
      targetType: QuestTargetType.PAGES,
      targetCount: 25,
      isActive: true,
      endsAt: gelecekHafta,
      categoryId: null,
      bookId: null,
    },
    {
      title: "Bilim Kurgu maratonu",
      description: "Bilim Kurgu kategorisinde bir kitap bitir ve 2 sayfa alıntısı paylaş.",
      xpReward: 150,
      difficulty: Difficulty.ZOR,
      targetType: QuestTargetType.FINISH_BOOK,
      targetCount: 1,
      isActive: true,
      endsAt: gelecekHafta,
      categoryId: kategoriler.get("bilim-kurgu")!,
      bookId: kitaplar.get("Dune")!,
    },
    {
      title: "Haftalık alıntı avı",
      description: "Okuduğun kitaplardan etkilendiğin 3 farklı sayfadan alıntı bırak.",
      xpReward: 75,
      difficulty: Difficulty.ORTA,
      targetType: QuestTargetType.QUOTES,
      targetCount: 3,
      isActive: true,
      endsAt: gelecekHafta,
      categoryId: null,
      bookId: null,
    },
  ];

  for (const g of gorevVerileri) {
    await prisma.quest.upsert({
      where: { title: g.title },
      update: { description: g.description, xpReward: g.xpReward, isActive: g.isActive },
      create: g,
    });
  }

  // 6. Örnek Okuma İlerlemesi, Alıntı, Söyleşi ve Puan Kaydı
  const duneId = kitaplar.get("Dune")!;
  await prisma.readingProgress.upsert({
    where: { userId_bookId: { userId: ayse.id, bookId: duneId } },
    update: {},
    create: {
      userId: ayse.id,
      bookId: duneId,
      currentPage: 140,
      completed: false,
    },
  });

  const mevcutAlinti = await prisma.quote.findFirst({
    where: { userId: ayse.id, bookId: duneId, pageNumber: 42 },
  });
  if (!mevcutAlinti) {
    await prisma.quote.create({
      data: {
        userId: ayse.id,
        bookId: duneId,
        pageNumber: 42,
        content: "Korku akıl katilidir. Korku, toptan yok oluşu getiren küçük ölümdür.",
        note: "Kitabın ana felsefesini özetleyen en güçlü pasajlardan biri.",
      },
    });
  }

  const mevcutKonu = await prisma.discussionTopic.findFirst({
    where: { title: "Dune'da ekoloji ve liderlik teması" },
  });
  if (!mevcutKonu) {
    const konu = await prisma.discussionTopic.create({
      data: {
        categoryId: kategoriler.get("bilim-kurgu")!,
        authorId: ayse.id,
        bookId: duneId,
        title: "Dune'da ekoloji ve liderlik teması",
        content: "Arrakis'in su kıtlığı sizce karakterlerin siyasi kararlarını nasıl şekillendiriyor?",
      },
    });

    await prisma.discussionPost.create({
      data: {
        topicId: konu.id,
        authorId: kerem.id,
        content: "Su yalnızca bir kaynak değil, toplumsal güvenin ve disiplinin temel ölçüsü haline geliyor.",
      },
    });
  }

  // Örnek kazanılmış rozet ve puan geçmişi
  await prisma.userBadge.upsert({
    where: { userId_badgeId: { userId: ayse.id, badgeId: rozetler.get("ILK_SAYFA")! } },
    update: {},
    create: { userId: ayse.id, badgeId: rozetler.get("ILK_SAYFA")! },
  });

  await prisma.userBadge.upsert({
    where: { userId_badgeId: { userId: ayse.id, badgeId: rozetler.get("ILK_ALINTI")! } },
    update: {},
    create: { userId: ayse.id, badgeId: rozetler.get("ILK_ALINTI")! },
  });

  const logSayisi = await prisma.pointLog.count({ where: { userId: ayse.id } });
  if (logSayisi === 0) {
    await prisma.pointLog.createMany({
      data: [
        {
          userId: ayse.id,
          action: PointAction.READING_PROGRESS,
          amount: 140,
          description: "Dune kitabında 140 sayfa okuma ilerlemesi",
          referenceId: duneId,
        },
        {
          userId: ayse.id,
          action: PointAction.QUOTE,
          amount: 25,
          description: "Dune (Sayfa 42) alıntı paylaşımı",
          referenceId: duneId,
        },
        {
          userId: ayse.id,
          action: PointAction.DISCUSSION_TOPIC,
          amount: 20,
          description: "Bilim Kurgu söyleşi konusu açıldı",
        },
      ],
    });
  }

  console.log("Seed işlemi başarıyla tamamlandı!");
}

main()
  .catch((e) => {
    console.error("Seed hatası:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
