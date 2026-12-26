# PolyGo Faz 3a: Görevler ve Poly (tasarım)

Mockup: [`docs/design/2026-12-26-phase3a-missions-mockup.html`](../../design/2026-12-26-phase3a-missions-mockup.html)
Önceki fazlar: [Faz 1 + çerçeve](2026-12-25-polygo-rebuild-design.md), [Faz 2 görsel kimlik](2026-12-25-polygo-phase2-visual-identity-design.md)

## Amaç ve neden

Ana sayfa "AI ile konuş, XP kazan" diyor, ama Görevler ekranı bu sözü tutmuyor:

- **Uzun yol.** Konuşmaya ulaşmak için 4–5 tık gerekiyor (seviye → alan → rol → senaryo).
- **Yenileme konumu kaybettiriyor.** Adım adreste tutulmadığı için yenileme ve geri tuşu kullanıcıyı başa atıyor.
- **Ekran yanlış veri gösteriyor.** XP çubuğu sabit yazılmış ("Level 02 / %45"). Kartlar +30 XP, konuşma sırasındaki sayaç ise tur tur artan bir XP gösteriyor; sunucu ise görev başına sabit 50 XP veriyor.
- **Poly içeriği kapatıyor.** Sağ altta ekrana sabitlenmiş Poly, başlıkların ve içeriğin üstüne biniyor.

Faz 3a'nın hedefi şu: kullanıcı Görevler'e girdiği anda doğru görevi bulsun, tek tıkla konuşmaya başlasın, sayfayı yenilese de konuşmasını kaybetmesin. Poly bu deneyimin içinde, ekranın bir parçası olarak dursun.

Faz 3 iki parçaya bölündü. **3a** (bu doküman) Görevler'i ve Poly'nin bütün ekranlardaki yerini kapsıyor. **3b** Explorer, Kelimeler ve Dashboard düzenlerini, erişilebilirlik turunu ve performansı kapsayacak.

## Hedefler

1. `/missions` adresinde tek bir **görev seçme ekranı**: dil, seviye, alan ve meslek filtreleri; hazır senaryolar kart olarak; AI ile yeni görev üretme.
2. Her görev için kendi adresinde bir **konuşma ekranı** (`/missions/<görev>`): karttan tek tıkla açılır, geri tuşu seçme ekranına döner.
3. **Kaldığı yerden devam**: konuşma o sekme için tarayıcıda saklanır, yenilenince aynı turdan sürer.
4. **Çoktan seçmeli testler** aynı sayfada ikinci sekmede, yeni görünümle. Test mantığı değişmez.
5. **Yeni Poly**: logodaki bukalemunla aynı çizgide, kalın konturlu SVG. Seviyeye göre renk değiştirir, duruma göre tepki verir.
6. **Ekrana sabitlenmiş Poly kalkar.** Poly her ekranda sayfanın içinde durur ve hiçbir içeriği kapatmaz.
7. **Doğru XP**: ekranda yalnızca sunucunun gerçekten verdiği XP görünür.

## Hedef olmayanlar

- Veritabanı değişikliği yok: yeni tablo, sütun veya fonksiyon eklenmez.
- Kalan günlük AI hakkı gösterilmez. Tarayıcı bu bilgiyi okuyamıyor; göstermek için migration gerekir (3b'de ya da sonra).
- AI kotası (misafir 10, hesap 60) ve AI prompt'ları değişmez.
- Explorer, Kelimeler ve Dashboard'ın düzeni 3b'ye kalır. 3a bu ekranlarda yalnızca sabit Poly'yi kaldırıp yerine küçük bir Poly şeridi koyar.
- Konuşmanın başka cihazdan sürdürülmesi yok.
- Karanlık mod yok.

## Anti-hedefler

Aşağıdakiler olursa çalışsa bile başarısızlık sayılır:

- Bir konuşmanın sayfa yenilemesiyle kaybolması.
- Poly'nin herhangi bir ekranda içeriğin üstüne binmesi.
- Sunucunun vermediği bir XP'nin ekranda görünmesi.
- Konuşmaya başlamanın bugünkünden daha fazla tık gerektirmesi.
- Japonca, Korece veya Çince yazarken karakter birleştirmeyi onaylayan Enter'ın mesajı göndermesi.
- Faz 1–2 testlerinin veya smoke testinin kırılması.

## Kısıtlar

- Faz 2'nin tokenları ve `src/ui/` bileşenleri kullanılır; sayfa içinde ham hex yazılmaz.
- Pembe zemin üstünde beyaz metin kullanılmaz. Metin ve zemin çiftleri `TEXT_PAIRS` içinden seçilir.
- Hareket `prefers-reduced-motion` ayarına uyar: zıplama ve sallanma kapanır, yalnızca durum değişir.
- Sunucu tarafı aynen kalır:
  - `callAi('mission-turn' | 'mission-scenarios', …)` çağrıları;
  - `awardXp('mission', sessionId)` ile görev başına 50 XP ve günlük 1000 XP üst sınırı;
  - `retrieval_sessions` ve `retrieval_logs` kayıtları.
- Görevler sayfası misafirlere de açık kalır; görev başlarken anonim oturum açılır (`ensureSession`).

## Yaklaşımlar

1. **Adreslere göre parçalara ayırmak (seçildi).** Seçme ekranı, konuşma ekranı ve test akışı ayrı bileşenler olur. Filtreleme ve konuşmayı saklama mantığı saf fonksiyonlara çıkar, birim testi yazılır. 1.400 satırlık `PracticeTestsView.tsx` silinir.
   - Neden bu: "tek tıkla konuşma" ve "kaldığı yerden devam", görevin kendi adresine ve kendi saklama mantığına sahip olmasını zaten gerektiriyor.
2. **Tek bileşeni koruyup `step` değerini adresten okumak.** Daha az değişiklik, ama dev dosya kalır ve kısa yolu kurmak için çoğu yine elden geçer. Reddedildi.
3. **İç içe adresler ve ortak context.** Durum tek yerde toplanır, ama yenilemede o durumun yeniden kurulması gerekir ve test zorlaşır. Reddedildi.

Poly'nin yeri için üç seçenek konuşuldu: sayfanın içinde, ekranda yüzen ama küçük, ya da ikisinin karışımı. **Sayfanın içinde** seçildi.

## Tasarım

### 1. Adresler

| Adres | Ne gösterir |
|---|---|
| `/missions` | Görev seçme. "Missions" sekmesi açık. |
| `/missions?tab=tests` | Aynı sayfa, "Practice tests" sekmesi açık. |
| `/missions/<uuid>` | Veritabanındaki bir senaryonun konuşması. |
| `/missions/ai-<id>` | AI'ın ürettiği bir senaryonun konuşması (yalnızca üretildiği sekmede açılır). |

Adreslerle ilgili kurallar:

- **Menü ve sayfa başlığı.** "Missions" menü öğesi `/missions/...` altındaki her adreste seçili görünür. `viewForPath` ve sayfa başlığı da alt adresleri tanır. Konuşmada sayfa başlığı "<görev adı> · PolyGo" olur.
- **Bilinmeyen senaryo.** Veritabanında olmayan bir uuid ya da bu sekmede bulunmayan bir `ai-` adresi açılırsa: `/missions`'a `replace` ile dönülür ve bilgi bildirimi gösterilir ("That mission isn't available any more. Pick another one.").
- **Tarayıcı geçmişi.** Sekme değişimi `replace` ile yapılır. Böylece geri tuşu sekmeler arasında değil, sayfalar arasında gezer.

### 2. Görev seçme ekranı (`/missions`)

Mockup'taki 1. ve 3. çerçeve.

**Başlık kartı** (`sun` zemin):
- Poly'nin baş hali, "Pick a mission" başlığı ve tek cümlelik açıklama.
- Sağda gerçek seviye ve XP: "LEVEL 3 · 234 / 500 XP" ve `ProgressBar`. Değerler `xpProgress` ile hesaplanır.
- Altında "EVERY MISSION: +50 XP".

**Devam bandı.** Bu sekmede yarım kalmış bir görev varsa başlık kartının altında görünür: "Continue: Allergy at table 4 · turn 3/7 [Continue →]". Butonun yanında "Discard" bağlantısı var; onay penceresi açar.

**Sekmeler:** "Missions" ve "Practice tests". `role="tablist"`, sol/sağ ok tuşlarıyla gezilir.

**Filtreler** (`Card` içinde):
- **"I'm practising":** dil seçimi, yerel `<select>`. Liste `LANGUAGES`'ten gelir (15 dil); seçenekler yalnızca dil adıdır, bayrak görseli yoktur.
- **"Level":** A1–C2 çipleri. Tek seçim, `aria-pressed`. Satıra sığmayınca alt satıra geçer.
- **"Track":** "Daily life" / "Work".
- **"Role":** yalnızca "Work" seçiliyken görünür. Liste, senaryolardaki benzersiz `role` değerlerinden alfabetik olarak üretilir; varsayılan ilk rol.
- **Hatırlama:** seçimler `localStorage` içinde `polygo:mission-filters` anahtarıyla saklanır.
- **İlk ziyaret varsayılanı:** English, A1, Daily life. *(benim kararım: yeni gelen birine önce en kolay görevler gösterilir)*

**Senaryo listesi:**
- Filtrenin hemen altında "N missions for <rol> · <seviye>" yazar; filtreler değişince bu satır `aria-live="polite"` ile ekran okuyucuya duyurulur.
- Kartlar geniş ekranda 3, orta ekranda 2, telefonda 1 sütun.
- Her kartta seviye çipi, kategori çipi, başlık, açıklama, "+50 XP" ve "Start →" butonu var. Butonun erişilebilir adı "Start <başlık>".
- **Eşleme:** veritabanında `path` alanı 'Direct' ise Daily life, 'Job' ise Work sayılır. Seviye `difficulty` alanıdır; eski 'Beginner/Intermediate/Advanced' değerleri `toCefr` ile çevrilir.
- **Sıralama:** veritabanından gelen senaryolar başlığa göre; bu sekmede AI'ın ürettikleri en üstte, "NEW" çipiyle.

**AI kartı** (listenin sonunda, kesik çizgili):
- "Want something new?" başlığı ve "✦ Find me new missions" butonu, altında "Uses 1 of your AI turns".
- Basınca `mission-scenarios` çağrılır. Beklerken buton `loading` durumuna geçer.
- Hata olursa mevcut `AiErrorNotice` gösterilir; kota bittiyse kotaya özel mesaj çıkar.
- Üretilen senaryolar bu sekmede saklanır (bkz. §4).

**Boş sonuç:** filtreye uyan senaryo yoksa "No ready-made missions here yet." yazar ve AI kartı yine görünür.

**Yükleme ve hata:**
- Senaryolar yüklenirken 6 iskelet kart gösterilir.
- Veritabanına ulaşılamazsa "Couldn't load missions." mesajı ve "Try again" butonu gösterilir. AI kartı da gizlenir, çünkü oturum açmak da veritabanı gerektiriyor.

**Bir göreve başlamak:**
1. `ensureSession()` çağrılır (gerekirse misafir oturumu açılır).
2. `retrieval_sessions` tablosuna satır eklenir.
3. Konuşma kaydı sekmede saklanır.
4. `/missions/<id>` adresine gidilir.

Oturum açılamazsa hata bildirimi gösterilir ve seçme ekranında kalınır. Bugünkü gibi oturum satırı olmadan konuşmaya girilmez, çünkü XP o satıra bağlı.

### 3. Konuşma ekranı (`/missions/<id>`)

Mockup'taki 2. ve 4. çerçeve.

**Üst şerit:**
- "← Missions" butonu (seçme ekranına `Link`).
- Görev adı (uzunsa üç noktayla kısaltılır), seviye çipi, dil çipi.
- "TURN 3 / 7" yazısı ve 7 kutulu tur göstergesi. Kullanılmış turlar dolu `ink`, kalanlar boş. Gösterge `role="img"` ve "Turn 3 of 7" etiketi taşır.
- "REWARD +50 XP" çipi.

**Konuşma kartı:**
- Konuşma alanı `role="log"` ve `aria-live="polite"`.
- Balonlar: karşı taraf `paper` zeminli ve "Guest:" gibi rol adıyla başlar; kullanıcı `sky` zeminli, beyaz metin; AI'ın düzeltmesi `win-soft` zeminli, kesik çizgili, "Tip:" ile başlar.
- Karşı tarafın balonu her zaman "Partner:" ile başlar. Senaryo verisinde karşı tarafın adı yok; mockup'taki "Guest:" yalnızca örnek. *(benim kararım)*
- **Boş başlangıç:** Konuşmayı kullanıcı açar. "SECURE LINK ESTABLISHED" yerine görevin açıklaması ve "You start! Say hello and get going." yazar.
- **Beklerken:** "Poly is checking your answer…" satırı görünür, gönder butonu `loading` olur, cevap kutusu yazılabilir kalır.
- **Mesaj gönderme:**
  - Etiket "Your reply (<dil>)". Cevap kutusu bir `textarea`.
  - Enter gönderir, Shift+Enter yeni satır açar.
  - Harf birleştirme sırasındaki Enter (`isComposing` veya `keyCode 229`) göndermez.
  - Tuş basılı tutulup tekrar ettiğinde (`repeat`) göndermez.
  - Boş mesaj gönderilmez.
  - Bekleyen bir cevap varken yeni gönderim yapılamaz.
  - Telefon klavyeleri için "Send" butonu her zaman görünür.
- **Hata:** AI çağrısı başarısız olursa bugünkü `pendingTurn` ve "Try again" davranışı korunur. Kota hatasında mesaj şu olur: "You've used today's AI turns. Your mission is saved, come back tomorrow." Görev kaydı silinmez.

**Sağ sütun** (geniş ekran):
1. **Poly kartı** (`win-soft` zemin): konuşma balonu, tam boy Poly ve "POLY · LV n" çipi.
2. **Görev kartı:**
   - "YOUR TASK" başlığı ve senaryonun açıklaması (`task` alanı doluysa o, değilse `description`).
   - "SUGGESTED REPLIES" başlığı altında son AI cevabıyla gelen öneriler buton olarak listelenir. Dokununca öneri cevap kutusuna yazılır ve odak kutuya geçer.
   - Altında "They come with each answer, so they cost nothing extra."

**Telefonda (sm altı):**
- Sağ sütun kalkar.
- Üst şeritte Poly'nin küçük baş hali durur.
- Şeridin altında `win-soft` bir bant Poly'nin cümlesini ve "Task & suggested replies" düğmesini gösterir. Düğme bir açılır panel açar (`aria-expanded`).

**Görev sonu** (mockup 5):
- Son tur bitince bugünkü `finishMission` mantığı çalışır: oturum `completed` yapılır, ardından `awardXp` çağrılır.
- Ekranda tam boy Poly kutlar, "MISSION COMPLETE" yazar.
- **XP satırı** sunucunun cevabına göre:
  - `awarded > 0` ise "+<awarded> XP".
  - `awarded === 0` ise "Daily XP limit reached. Your progress still counts."
  - Cevap `null` (ağ hatası) ise "We couldn't add your XP. Check your connection." ve "Try again" butonu. Bu buton yalnızca `awardXp` çağrısını tekrarlar.
- Altında seviye çubuğu ve "Poly is N XP away from level L+1" cümlesi.
- **Butonlar:** "Next mission →" aynı filtrelerden, henüz oynanmamış (bu sekmede tamamlanmamış) ilk senaryoyu açar; yoksa seçme ekranına döner. "Back to missions" seçme ekranına döner.
- **Seviye atlama:** "LEVEL UP! Poly is now level L" bandı görünür. Poly yeni seviyenin rengine geçerse bu bantta söylenir.
- Görev sonu ekranı da sekmede saklanır; yenilenince yine görünür. Sekmedeki kayıt "Next mission" veya "Back to missions"a basılınca silinir.
- Bugünkü `retrievalStats.correct/total` gibi tur başına XP hesapları ekrandan kalkar.

### 4. Sekmede saklama (`sessionStorage`)

**Anahtarlar:**

| Anahtar | İçerik | Ne zaman silinir |
|---|---|---|
| `polygo:mission:v1` | Tek bir aktif görev kaydı (aşağıda) | "Next mission", "Back to missions" (görev bittiyse) veya "Discard" |
| `polygo:ai-scenarios:v1` | Bu sekmede üretilen AI senaryoları (en fazla 30, en yenisi başta) | Sekme kapanınca |
| `polygo:completed-missions:v1` | Bu sekmede tamamlanan senaryo id'leri ("Next mission" bunları atlar) | Sekme kapanınca |

Aynı sekmede aynı anda tek bir aktif görev olur. *(benim kararım: devam bandı tek görevi gösteriyor; birden çok yarım görev ekranı karmaşıklaştırır)*

**Görev kaydı (`MissionRecord`):**
- `version: 1`
- `scenario`: `id`, `title`, `description`, `task?`, `level`, `track`, `role?`
- `language`
- `sessionId: string | null`
- `turns: { role: 'user' | 'ai', content, feedback? }[]`
- `turnsLeft`
- `suggestions: string[]`
- `pendingMessage: string | null`
- `status: 'active' | 'complete'`
- `result`: görev bitince `awardXp`'nin döndürdüğü `XpResult` ve buna ek olarak `leveledUp` (önceki seviyeyle karşılaştırılarak hesaplanır). Ağ hatasında `null`.

**Kurallar:**
- Her tur sonunda kayıt yazılır.
- Okuma bir saf fonksiyondur: bozuk JSON, farklı sürüm ya da eksik alan olursa `null` döner ve kayıt silinir. Bu durumda kullanıcı seçme ekranına düşer ve uygulama çökmez.
- `/missions/<id>` açıldığında:
  1. Kayıt varsa ve senaryo id'si adresle eşleşiyorsa görev sürdürülür.
  2. Kayıt farklı bir göreve aitse ve `active` durumdaysa onay penceresi açılır: "You have an unfinished mission: <title>. Start this one instead?" ve "Start new" / "Keep current". "Keep current" eski görevin adresine götürür.
  3. Kayıt yoksa yeni görev başlatılır (§2'deki adımlar).
- `sessionStorage` kullanılamıyorsa (gizli mod kotası vb.) uygulama çökmez. Yalnızca yenilemede devam etme çalışmaz.

### 5. Test sekmesi

- Bugünkü `selection` → `assessment-interface` → `results` akışı ayrı bir bileşene taşınır. AI çağrıları ve puanlama aynı kalır.
- Görünüm Faz 2 bileşenleriyle yenilenir: `Card`, `Button`, `Chip`, `ProgressBar`.
- Testin ortasındaki durum saklanmaz; yenilenince test sekmesine dönülür. *(benim kararım: kullanıcı yalnızca konuşma için devam istedi)*

### 6. Poly

**Bileşen:** `src/ui/Poly.tsx` dosyasında SVG olarak çizilir.
- Biçim logodaki `PolyMark` ile aynı: tepe ibiği, taret gözler, pembe yanaklar, kalın `ink` kontur.
- Tam boy hali gövde, dört kısa ayak ve kıvrık kuyruk ekler.

**Özellikler:**

| Özellik | Değerler |
|---|---|
| `level` | sayı |
| `mood` | `'idle' \| 'thinking' \| 'happy' \| 'gentle' \| 'celebrate'` |
| `variant` | `'head' \| 'full'` |
| `size` | px |
| `label?` | varsa SVG `role="img"` ve bu `aria-label` ile okunur; yoksa `aria-hidden` |

**Seviye rengi** (`POLY_SKINS`, `src/ui/tokens.ts` içinde, düz renkler, gradyan yok):

| Seviye | Renk |
|---|---|
| 1–2 | gri |
| 3–4 | yeşil (`win`) |
| 5–6 | mavi |
| 7–8 | mor |
| 9–10 | turuncu |
| 11+ | altın |

Logo (`PolyMark`) her zaman yeşil kalır.

**Ruh halleri:**

| Mood | Görünüm |
|---|---|
| `idle` | Hafif nefes alma hareketi |
| `thinking` | Göz bebekleri yukarı kayar, kafanın yanında üç nokta |
| `happy` | Kısa zıplama, gülümseme genişler |
| `gentle` | Kafa hafifçe eğilir, yumuşak gülümseme |
| `celebrate` | Zıplama ve etrafında yıldızlar |

Hareket `motion` ile yapılır. `prefers-reduced-motion` açıksa hiçbiri oynamaz, yalnızca yüz ifadesi değişir.

**Cümleler:**
- `src/ui/polyLines.ts` her ruh hali için 4–6 kısa İngilizce cümle tutar.
- Seçim `polyLine(mood, seed)` ile deterministik yapılır (seed = tur sırası), böylece test edilebilir.
- Poly'nin balonu ekran okuyucuya duyurulmaz; konuşma alanı zaten duyuruluyor.

**Ruh hali kuralları** (konuşmada):

| Durum | Mood |
|---|---|
| Cevap beklenirken | `thinking` |
| AI cevabı geldi, `feedback` övgü içeriyor ya da boş | `happy` |
| AI cevabı geldi, `feedback` düzeltme içeriyor | `gentle` |
| Görev sonu ya da seviye atlama | `celebrate` |
| Hata | `gentle` + "Let's try that again." |
| Diğer zamanlar | `idle` |

Övgü ile düzeltmeyi ayırmak için AI yanıtındaki `xp` değeri kullanılır: 20 ve üstü `happy`, altı `gentle`. *(benim kararım: bu değer bugün ekranda gösteriliyor ama sunucu XP'si değil; yalnızca Poly'nin tepkisi için kullanılır ve ekranda görünmez)*

**Ekrana sabitlenmiş Poly kalkar:**
- `PolyCompanion.tsx` silinir.
- `App`'teki `polyStatus`, `isPolyCelebrating` ve `isAiProcessing` durumları kalkar. Kelimeler'e geçen `setIsAiProcessing` özelliği de kalkar.
- Seviye ve XP için `App`'te yalnızca profil durumu kalır (`retrievalStats` sadeleşir: `xp`, `level`, `streak`).

**Diğer ekranlarda Poly şeridi (`PolyTip`):**
- Explorer, Kelimeler ve Dashboard'ın en üstünde, sayfa başlığının altında bir şerit: Poly'nin baş hali (48 px) ve tek cümle.
  - Explorer: "Pick a country and read a short story about it."
  - Kelimeler: "Save words you meet, then ask me for a reading."
  - Dashboard: "Day <streak> of your streak. Keep it going!"
- Bu üç ekranın geri kalanı 3b'ye kadar değişmez.
- Ana sayfa ve giriş sayfası Faz 2'deki gibi kalır.

### 7. Silinenler

- `src/views/PracticeTestsView.tsx`. İçindeki şunlar kalkar:
  - ulaşılamayan "AI Writing Missions" ekranları (`writing-selection`, `writing-interface`);
  - sahte "Global Progress" çubuğu;
  - dicebear avatarı;
  - "SECURE LINK" ve "ABORT MISSION" gibi askeri dil.
- `src/components/PolyCompanion.tsx`.
- `vercel.json` CSP'sinden `api.dicebear.com` (başka kullanan yok). `transparenttextures` Explorer'da kullanıldığı için 3b'ye kalır.

## Doğrulama

**Birim testleri (Vitest):**
- **Filtreleme:**
  - Daily/Work eşlemesi ve eski seviye adlarının çevrilmesi;
  - rol listesinin benzersiz ve sıralı olması;
  - boş sonuç;
  - AI senaryolarının "NEW" ile en üstte olması.
- **Görev kaydı:**
  - yaz/oku gidiş-dönüşü;
  - bozuk JSON, farklı sürüm ve eksik alanda `null` dönmesi;
  - `sessionStorage` hata fırlattığında çökmemesi.
- **"Next mission":** tamamlananları atlayan seçim.
- **Enter kuralı:** `isComposing`, `keyCode 229`, Shift, `repeat` ve normal Enter durumları.
- **Poly:** `polyLine` deterministik; `POLY_SKINS` seviye sınırları (2/3, 4/5, …, 10/11).

**Smoke testi** (Playwright; sahte oturum, sahte REST cevapları ve sahte `/api/ai`):
1. `/missions` kartları listeler. B1 ve Work → Executive Chef seçilince sayı ve kartlar değişir. Sayfa yenilenince filtreler korunur.
2. "Start" ile adres `/missions/<id>` olur. Bir mesaj gönderilince AI cevabı ve tur 2/7 görünür.
3. Yenilemeden sonra aynı konuşma ve tur görünür.
4. Geri tuşu seçme ekranını ve "Continue" bandını gösterir.
5. Japonca yazarken basılan Enter (`isComposing: true`) mesaj göndermez.
6. Bilinmeyen bir `/missions/<uuid>` ve başka sekmeden açılan `/missions/ai-x` adresi seçme ekranına döner ve bildirim gösterir.
7. Son tur sonunda "MISSION COMPLETE" ve sahte `award_xp` cevabındaki XP görünür.
8. `/missions?tab=tests` test sekmesini açar.
9. 375 px'te `/missions` ve konuşma ekranı yana taşmaz.
10. Hiçbir sayfada ekrana sabitlenmiş Poly yoktur: `position: fixed` olan ve Poly SVG'si içeren eleman bulunmaz.
11. Bütün sayfalarda tarayıcı penceresi (`alert`/`confirm`) açılmaz ve sayfa hatası oluşmaz.

**Ekran görüntüleri:** `npm run screenshots` betiği seçme ve konuşma ekranlarını da (375/768/1280/1440 px) çeker. Konuşma için sahte oturum kullanılır.

## Gözden geçirmede özellikle bakılacaklar

1. Sekmedeki kayıt elle bozulmuş veya eski sürümden kalmışsa uygulama çökmemeli, seçme ekranına dönmeli.
2. Kota bir görevin ortasında biterse konuşma silinmemeli; ertesi gün aynı sekmede kaldığı yerden sürmeli.
3. Gönder butonuna çift tıklamak ya da Enter'ı basılı tutmak iki AI çağrısı yapmamalı.
4. Veritabanından silinmiş bir senaryonun adresi açılırsa seçme ekranına dönülmeli ve bildirim gösterilmeli.
5. Çok uzun bir senaryo başlığı ya da rol adı üst şeridi ve kartları 375 px'te taşırmamalı.

## Kurucuya kalanlar

- Dosya ve bileşen adları. Önerim `src/views/missions/` altında şunlar: `MissionsPage`, `MissionPicker`, `MissionChat`, `MissionComplete`, `PracticeTests` ve saf mantık için `src/missions/filters.ts` ile `src/missions/store.ts`.
- Poly SVG'sinin son çizgileri. Mockup bir yön; Poly 48 px'te bile bukalemun olarak okunmalı.
- Poly cümlelerinin metni (kısa, sıcak, İngilizce).
- İskelet kartların görünümü.

## Benim kararlarım (kontrol et)

- İlk ziyarette varsayılan filtre: English, A1, Daily life.
- Aynı sekmede tek aktif görev. Başka bir göreve başlanırsa onay penceresi açılır.
- Testin ortası saklanmaz, yalnızca konuşma saklanır.
- Karşı tarafın balonu her zaman "Partner:" ile başlar.
- AI'ın tur başına verdiği `xp` değeri yalnızca Poly'nin tepkisini seçmek için kullanılır, ekranda gösterilmez.
- `PolyMark` (logo) her seviyede yeşil kalır; seviye rengi yalnızca uygulama içindeki Poly'de değişir.
- Explorer, Kelimeler ve Dashboard 3a'da yalnızca sabit Poly'yi kaybeder ve bir `PolyTip` şeridi kazanır; düzenleri 3b'de değişir.
- Kalan günlük AI hakkı gösterilmez (veritabanı değişikliği gerektirir).
- `api.dicebear.com` CSP'den çıkar.
