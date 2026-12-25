# PolyGo Yeniden Yapılandırma — Tasarım Dokümanı

Tarih: 2026-12-25 · Durum: Faz 1 detaylı, Faz 2–3 çerçeve

## Amaç ve neden

PolyGo, sahibinin ilk web projelerinden biri; sunumlar bitti ve şimdi kişisel olarak geliştirilmek isteniyor. Hedef: siteyi **eğlenceli, oyunlaştırılmış, gerçekten çalışan bir AI dil pratiği platformuna** dönüştürmek. Poly maskotu ve XP sistemi markanın kalbi olarak kalır.

## Kararlar (kullanıcıyla netleşenler)

- **Ürün odağı:** AI pratiği. Pazar yeri (eğitmenler, paketler, hediye dersler, sahte üyelik/ödeme) kaldırılır; yerine sade bir Free / Pro sayfası (ödeme "yakında").
- **His:** eğlenceli ve oyunlaştırılmış; Poly ve XP kalır.
- **Görsel yön:** B · Quest Brutal (`docs/design/2026-12-25-design-directions.html`). Kalın siyah kontur, sert ofset gölgeler, sarı/mavi/pembe/mor; Space Grotesk + piksel fontu yalnızca XP/rozetlerde; okuma ekranlarında sakin varyant.
- **Yaklaşım:** aşamalı yeniden yapılandırma, 3 faz; her faz sonunda site çalışır, ayrı PR.

## Yaklaşımlar (değerlendirilenler)

1. **Aşamalı yeniden yapılandırma (seçildi):** önce temel (güvenlik, veri, yönlendirme), sonra görsel kimlik, sonra özellik ekranları. Çalışan kısımları (135 senaryo, harita, Poly) korur; her adım test edilebilir.
2. Sıfırdan yeniden yazım: temiz ama uzun; iyi olanı riske atar.
3. Önce sadece görsel: hızlı görünür sonuç ama açık API anahtarı ve bozuk yönlendirme üstüne kurulur.

## Hedefler / Hedef dışı / Anti-hedefler

**Hedefler (genel):** API anahtarı tarayıcıda olmayacak; kullanıcı kendi XP/token/planını yazamayacak; her sayfanın gerçek bir adresi olacak; tutarlı Quest Brutal tasarım sistemi; erişilebilir (klavye, aria, kontrast); hızlı (kod bölme, küçük görseller).

**Hedef dışı:** gerçek ödeme; gerçek eğitmen pazar yeri; tam hile koruması (XP için makul limitler yeterli); çoklu arayüz dili (arayüz İngilizce kalır); mobil uygulama.

**Anti-hedefler:** Poly'nin veya XP hissinin kaybolması; "kurumsal" soğuk bir görünüme kayma; sahte sosyal kanıt ("50k+ learners" gibi) ile güven kaybı; mevcut kullanıcıların verisinin kaybolması.

## Kısıtlar

- Vercel'de deploy (Vite SPA); her push'ta önizleme ortamı var.
- Supabase canlı veritabanı bu oturumdan doğrudan erişilemeyebilir; şema değişiklikleri **idempotent SQL migration** olarak yazılır, kullanıcı Supabase SQL Editor'da çalıştırır. Mevcut tablolar ve veriler silinmez.
- Kullanıcının yapması gereken panel işleri: Vercel'e `GEMINI_API_KEY` eklemek, Supabase'de yönlendirme (redirect) adreslerini güncellemek, anonim giriş ve manual linking'i açmak, migration'ı çalıştırmak, sızmış Gemini anahtarını yenilemek.
- **Supabase projesi şu an erişilemez görünüyor:** `kghosyhfubdaeufkbwfl.supabase.co` için DNS kaydı yok (2026-12-25). Ücretsiz planda hareketsiz projeler duraklatılır; kullanıcı panelden projeyi geri açmalı (ya da yeni proje kurulursa migration sıfırdan çalıştırılır). Faz 1 kodu bundan bağımsız yazılır; uçtan uca test proje açılınca yapılır.

---

## Faz 1 — Temel (detaylı)

### 1. AI çağrıları sunucuya

- `api/ai.ts` adında tek bir Vercel sunucu fonksiyonu. İstek: `POST /api/ai` `{ task, params }`.
- **Görevler (task):** `practice-test` (10 soru), `mission-scenarios` (3 senaryo), `mission-turn` (rol yapma turu), `explorer-article` (ülke makalesi + 5 soruluk quiz), `vocab-reading` (kelimelerden okuma metni).
- **Prompt'lar sunucuda** tutulur; istemci serbest metin prompt gönderemez (fonksiyon genel amaçlı bedava Gemini proxy'si olmasın). `params` her görev için doğrulanır (uzunluk, izinli değerler).
- Yanıtlar `responseMimeType: application/json` + `responseSchema` ile yapılandırılmış alınır; istemcideki regex ile JSON ayıklama kalkar. `mission-turn` da JSON döner: `{ reply, feedback, xp, hints[] }`.
- **Kimlik:** istemci Supabase oturum JWT'sini `Authorization: Bearer` ile gönderir; fonksiyon Supabase `auth.getUser()` ile doğrular. Oturumsuz istek → 401.
- **Misafirler (kullanıcı kararı):** giriş yapmamış ziyaretçi bir AI özelliğini ilk kullandığında istemci sessizce `supabase.auth.signInAnonymously()` ile anonim oturum açar (sadece siteye girip çıkana hesap açılmaz). Anonim kullanıcı XP kazanır, kelime kaydedebilir; arayüzde "İlerlemeni kaydet — hesap oluştur" çağrısı görünür. Kayıtta aynı kullanıcı kimliği korunur: e-posta için `auth.updateUser({ email, password })`, Google için `auth.linkIdentity()`; böylece ilerleme taşınır. Supabase panelinde "Anonymous sign-ins" ve "Manual linking" açık olmalı.
- **Kota:** kullanıcı başına günlük AI istek limiti: anonim 10, kayıtlı 60. Veritabanında `consume_ai_quota()` security definer fonksiyonu sayar (JWT'deki `is_anonymous` iddiasına göre limit seçer) ve izin verir/reddeder; fonksiyon bunu kullanıcının JWT'siyle çağırır (service role anahtarı gerekmez). Limit aşılırsa 429 ve misafire "hesap oluştur, limitin artsın" mesajı.
- Model adı ortam değişkeni `GEMINI_MODEL` (varsayılan: bugün kullanılan `gemini-3-flash-preview`).
- `vite.config.ts` içindeki `process.env.GEMINI_API_KEY` tanımı ve istemci bundle'ındaki `@google/genai` kaldırılır. Yerel geliştirme için Vite dev sunucusuna `/api/ai`'yi aynı handler ile servis eden küçük bir eklenti.
- `vercel.json` SPA rewrite kuralı `/api/` yollarını hariç tutacak şekilde düzeltilir (eski `api/` denemesinin çalışmamasının olası nedeni).
- CSP `connect-src`'den `generativelanguage.googleapis.com` ve kullanılmayan `firebaseio.com` çıkarılır.

### 2. Veri güvenliği ve XP

- Yeni migration: `supabase/migrations/20261225000000_foundation.sql` (idempotent).
- `profiles`: kullanıcı yalnızca kendi satırını okuyabilir; **güncelleyebileceği sütunlar** sınırlı (`current_language`, `display_name`). `xp`, `level`, `streak`, `tokens`, `subscription_plan` yalnızca sunucu fonksiyonlarıyla değişir.
- Yeni kullanıcı için profil, `auth.users` üzerindeki tetikleyiciyle otomatik oluşur (istemci insert'i kalkar).
- **XP tek kaynaktan:** istemci `profiles`'a XP yazmaz. XP, `award_xp(source, ref_id)` security definer fonksiyonu üzerinden verilir. Kaynaklar ve miktarlar sunucuda sabit: görev tamamlama 50, ülke keşfi 100, yazma görevi 30, pratik testi 0 (bugünkü davranış). Aynı `(user, source, ref_id)` için tekrar XP verilmez; günlük XP üst sınırı (ör. 1000). Seviye = `floor(xp/500)+1` sunucuda hesaplanır. Streak: son XP gününe göre sunucuda güncellenir.
- Eski XP tetikleyicileri (`tr_xp_*`) kaldırılır; çift XP biter.
- Şema dosyasında eksik olan, kodun kullandığı tablolar tanımlanır: `learning_goals`, `user_vocabulary`, `saved_readings` (sütunlar koddaki kullanımdan çıkarılır), RLS'li. `lessons` Faz 2'de pazar yeriyle birlikte kod tarafında kalkar; migration ona dokunmaz.
- Kök `supabase_schema.sql` güncel tam şemayı yansıtır (sıfırdan kurulumda hatasız çalışır: fonksiyonlar tetikleyicilerden önce).

### 3. Gerçek adresler (yönlendirme)

- `react-router` (v7, kütüphane modu, `BrowserRouter`). Rotalar: `/`, `/missions`, `/explorer`, `/vocabulary`, `/dashboard`, `/auth`, `/pricing`, `/about`, `/contact`; Faz 2'ye kadar mevcut `/tutors`, `/packages`, `/gifts` de rota olarak kalır.
- Girişe ihtiyaç duyan sayfalar (`/dashboard`, `/vocabulary`) oturumsuz ziyarette `/auth?next=…`'e yönlenir; girişten sonra geri döner. Anonim oturumu olan misafir bu sayfaları görebilir (verisi kendisine ait), üstte kayıt çağrısıyla.
- Bilinmeyen adres → 404 sayfası.
- Sayfa başlığı (`document.title`) rotaya göre değişir.

### 4. Hata düzeltmeleri

- **Menü kırılma aralığı:** masaüstü menü ve giriş butonları aynı eşikte (`xl`) görünür; altında hamburger menü her zaman vardır. 768–1279px boşluğu kapanır.
- **Google girişi:** popup akışı (AI Studio iframe kalıntısı) yerine standart yönlendirme akışı; dönüşte oturum otomatik alınır. Popup'ı kapatmak artık "başarılı giriş" sayılmaz. `public/auth-callback.html` kalkar.
- **Giriş formu:** şifre karmaşıklık kuralları yalnızca kayıtta uygulanır.
- İşe yaramayan istemci rate limiter'ı ve kullanılmayan `authSecurity.js` kaldırılır.
- AI hatasında "Error generating AI question" ile dolu sahte test yerine düzgün hata ekranı + "Tekrar dene".
- `App.tsx`'teki auth dinleyicisinin her sayfa değişiminde yeniden kurulması düzeltilir.

### 5. Doğrulama

- Test altyapısı: **Vitest**. Sunucu tarafı mantık test-first: görev parametre doğrulaması, prompt/şema seçimi, kimlik/kota hata yolları (Gemini ve Supabase mock'lu), rota tanımları.
- `npm run lint` (tsc) ve `npm run build` temiz.
- Playwright ile duman testi: her rota açılıyor, yenilemede aynı sayfada kalıyor, 768/1024/1280px'te menü erişilebilir.
- Canlı Gemini ve Supabase bu oturumdan erişilemediği için uçtan uca AI/DB testi Vercel önizlemesinde kullanıcıyla yapılır.

---

## Faz 2 — Görsel kimlik (çerçeve)

Quest Brutal tasarım tokenları (Tailwind v4 `@theme`), temel bileşenler (Button, Card, Chip, ProgressBar, Toast, Modal), yeni menü + alt bilgi + ana sayfa, "Poly**Go**" yazı logosu (3.8 MB PNG yerine SVG), favicon seti, Free / Pro sayfası, pazar yeri sayfalarının ve `lessons` kullanımının kaldırılması, `alert/prompt/confirm` yerine Toast/Modal, sahte iddiaların temizlenmesi. Ayrıntılar Faz 2 başında ui-ux-pro-max ile.

## Faz 3 — Özellik ekranları (çerçeve)

Görevler (Mission Hub), World Explorer, Kelimeler/Okuma, Panel yeni stile geçer; Poly durum tepkileri tüm ekranlarda; erişilebilirlik turu (aria, odak, kontrast, reduced-motion); performans (rota bazlı kod bölme, harita verisinin tembel yüklenmesi).

## Benim kararlarım (kullanıcı onayı bekliyor)

- Görev tamamlama sabit 50 XP (bugün tur başına 25 + tetikleyici 25 = ~200'e kadar çıkabiliyor); AI'ın tur başına verdiği XP puanı geri bildirim olarak gösterilir ama profile yazılmaz.
- Streak günlük seri olarak hesaplanır (bugün görev tamamlandıkça artıyor).
- Anonim oturum ilk AI kullanımında açılır, sayfa açılışında değil.
- Arayüz dili İngilizce kalır.

## Builder'a bırakılanlar

Dosya/bileşen bölümlemesi, prompt metinlerinin ince ayarı, test dosyası düzeni, XP sabitlerinin kesin değerleri (yukarıdakiler başlangıç), kota sayıları.
