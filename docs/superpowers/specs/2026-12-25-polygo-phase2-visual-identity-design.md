# PolyGo Faz 2 — Görsel Kimlik: Tasarım Dokümanı

Tarih: 2026-12-25 · Durum: kullanıcı onayı bekliyor · Üst doküman: `2026-12-25-polygo-rebuild-design.md`

## Amaç ve neden

Faz 1 siteyi güvenli ve çalışır hale getirdi. Görünüşü ise hâlâ eski ürünü, yani bir eğitmen pazar yerini anlatıyor: uydurma rakamlar, uydurma yorumlar, indirim şeritleri, 3.8 MB'lık akademik logo. Faz 2, seçilen **B · Quest Brutal** yönünü (`docs/design/2026-12-25-design-directions.html`) sitenin kimliği yapıyor. Ziyaretçi ilk saniyede bunun **eğlenceli, oyunlaştırılmış bir AI konuşma pratiği** olduğunu anlamalı ve kayıt olmadan bir göreve başlayabilmeli.

## Kararlar

Kullanıcıyla netleşenler:
- Görsel yön B · Quest Brutal: kalın siyah kontur, sert ofset gölge, sarı/mavi/pembe/mor, Space Grotesk; piksel fontu (Silkscreen) yalnızca XP, seviye ve rozetlerde.
- Pazar yeri (eğitmenler, paketler, hediye dersler) kalkar. Fiyatlandırma sade bir Free / Pro sayfasına iner.
- **Pro yalnızca vitrin:** "Coming soon" etiketi ve pasif buton. E-posta veya başka bir veri toplanmaz.
- Ana sayfanın amacı: ziyaretçinin hesap açmadan hemen bir göreve başlaması. Misafir oturumu Faz 1'de hazır.
- Arayüz dili İngilizce kalır.

## Hedefler / hedef dışı / anti-hedefler

**Hedefler**
- Tek kaynaktan tasarım tokenları (Tailwind v4 `@theme`). Bileşenlerde ham hex kullanılmaz.
- Küçük, tutarlı bir bileşen seti. Kabuk (menü, alt bilgi), ana sayfa, fiyatlandırma, giriş ve hakkında/iletişim sayfaları bu setle yeniden yapılır.
- SVG logo ve favicon seti. İlk yükleme yaklaşık 4 MB hafifler.
- Tüm `alert()` / `prompt()` / `confirm()` çağrıları (19 adet) bildirim ve onay penceresine dönüşür.
- Sahte iddialar tamamen temizlenir.
- WCAG AA: metin kontrastı ≥ 4.5:1, görünür klavye odağı, en az 44 px dokunma alanı, `prefers-reduced-motion`.

**Hedef dışı**
- Görevler (Mission Hub), World Explorer, Kelimeler ve Panel ekranlarının düzen değişikliği Faz 3'te. Bu ekranlar Faz 2'de yalnızca token değişikliğinden etkilenir (renk ve yazı tipi).
- Karanlık mod.
- Gerçek ödeme veya bekleme listesi.
- Yeni özellik.

**Anti-hedefler**
- Poly'nin veya XP hissinin geri plana düşmesi.
- "Kurumsal" soğukluk: gradyan, cam efekti, yumuşak gölgeler.
- Uydurma sosyal kanıt.
- Pembe zemin üstünde beyaz metin gibi kontrastı tutmayan renk çiftleri.
- Faz 1 testlerinin veya smoke testinin kırılması.

## Kısıtlar

- Faz 1'deki `npm test`, `npm run test:db`, `npm run lint`, `npm run build` ve `npm run smoke` yeşil kalır.
- Vercel'de SPA olarak yayınlanır. Bugünkü CSP Google Fonts'a izin veriyor (`style-src https://fonts.googleapis.com`, `font-src https://fonts.gstatic.com`); yazı tipleri oradan yüklenmeye devam eder. Ana sayfadan kalkan Unsplash ve dicebear görselleri `img-src`'den çıkarılabilir; Explorer'ın kullandığı `flagcdn.com` kalır.
- Görsel varlıklar repoda üretilir: SVG elle yazılır, PNG'ler betikle SVG'den çıkarılır. Harici görsel servisi kullanılmaz.

## Yaklaşımlar

1. **Önce tokenlar, sonra küçük bir kendi bileşen seti (seçildi).** `@theme` ile renk, kontur, gölge ve yazı tipi tokenları tanımlanır. `src/ui/` altında 6–8 bileşen yazılır; kabuk ve vitrin sayfaları bunlarla kurulur. Brutal görünüm basit CSS olduğundan bağımlılık eklemeye gerek yok. Faz 3 de aynı seti kullanır.
2. **shadcn/ui + Radix teması.** Erişilebilir pencere ve odak yönetimi hazır gelir. Ama çok sayıda bağımlılık ve Radix'in yumuşak varsayılanlarıyla sürekli boğuşmak gerekir; brutal görünüm için fazla ağır. Reddedildi.
3. **Bileşen olmadan sayfa sayfa yeniden stil.** En hızlı yol. Ama Faz 3'te aynı sınıf yığınları her ekrana kopyalanır ve tutarlılık dağılır. Reddedildi.

## Tasarım

### 1. Tokenlar (`src/index.css` `@theme`)

**Renkler** (kontrast değerleri ui-ux-pro-max ile hesaplandı):

| Token | Değer | Kullanım | Metin kuralı |
|---|---|---|---|
| `ink` | #0A0A0A | metin, kontur, gölge | — |
| `paper` | #FFFBEB | sayfa zemini | ink 19.1 · muted 7.3 |
| `card` | #FFFFFF | kart zemini | ink 19.8 |
| `muted` | #475569 | ikincil metin | paper ve card üzerinde ≥ 7 |
| `sun` | #FDE047 | birincil buton, "Go", vurgu | **yalnızca ink metin** (15.0) |
| `sky` | #1A56DB | bağlantı, XP çubuğu, odak halkası | beyaz metin 6.2 |
| `pop` | #EC4899 | ikon zemini, rozet | **ink metin** (5.6); beyaz metin yasak (3.5); ikon için 3:1 yeterli |
| `pop-strong` | #DB2777 | beyaz metinli pembe yüzey gerekirse | beyaz 4.6 |
| `grape` | #7C3AED | başlık vurgusu (`mark`), Pro kartı | beyaz 5.7 |
| `win` | #22C55E / açık #86EFAC | doğru cevap, başarı | ink metin |
| `danger` | #DC2626 | hata, silme | beyaz metin |

**Diğer tokenlar**
- Kontur 3 px (küçük öğelerde 2 px).
- Köşe: 12 px kart, 10 px buton, 8 px çip.
- Gölge: `shadow-brutal-sm` 2 px, `shadow-brutal` 4 px, `shadow-brutal-lg` 6 px, hepsi 0 bulanıklık ve ink renk.
- Odak: 3 px `sky` dış çizgi, 2 px boşluk, tüm etkileşimli öğelerde `:focus-visible`.
- Hareket: basınca `translate(2px, 2px)` ve gölge küçülmesi, 120–150 ms. `prefers-reduced-motion` açıkken dönüşüm ve animasyon kapanır.

**Yazı tipleri**
- Space Grotesk (400/500/700) gövde ve başlık; Silkscreen (400/700) XP, seviye ve rozet.
- Plus Jakarta Sans ve Press Start 2P kaldırılır.
- `--font-game` Space Grotesk 700'e, `--font-pixel` Silkscreen'e işaret eder. Böylece Faz 3 ekranları sınıf değiştirmeden yeni kimliğe kayar.
- Gövde metni en az 16 px, satır yüksekliği 1.5.

### 2. Bileşenler (`src/ui/`)

- **Button**: `primary` (sun/ink), `secondary` (card/ink), `danger`, `ghost`; `sm`/`md`/`lg`. En az 44 px yükseklik; `disabled` ve `loading` durumları. `as` ile `Link` olarak da kullanılabilir.
- **Card**: kontur, köşe, gölge; isteğe bağlı `interactive` hover/press.
- **Chip / Badge**: Silkscreen, 2 px kontur; `level`, `xp`, `soon` varyantları.
- **ProgressBar**: XP çubuğu. `role="progressbar"`, `aria-valuenow`, `aria-valuemax`.
- **Toast** (sağlayıcı + `useToast()`):
  - `success` ve `info` 4 sn sonra kapanır, `role="status"`.
  - `error` kullanıcı kapatana kadar kalır, `role="alert"`, kapatma butonu var.
  - Aynı anda en fazla 3 bildirim görünür.
- **Modal / ConfirmDialog** (`useConfirm()` → `Promise<boolean>`):
  - `role="dialog"` ve `aria-modal`.
  - Açılınca odak içeri taşınır, Esc kapatır, odak pencere içinde döner, kapanınca tetikleyiciye geri döner.
  - `prompt()` yerine içinde input olan bir Modal kullanılır.
- **Input / Field**: görünür etiket, alan altında hata metni (`aria-describedby`), 2 px kontur, odakta sky halka. Giriş sayfası ve Modal formları kullanır.
- **XpBadge**: seviye + XP; menüde ve panelde.

### 3. Logo ve favicon

- **Yazı logosu (SVG):** "Poly" ink renkte, "Go" ink konturlu `sun` kutu içinde (mockup'taki `.brand`). Solunda küçük Poly başı (bukalemun, kalın kontur). Bugünkü "The Next Generation of Language Learning" sloganı kalkar.
- **Favicon:** Poly başı. `favicon.svg`, `favicon.ico` (32/16), `apple-touch-icon.png` (180), `icon-192.png` / `icon-512.png` (manifest). PNG'ler SVG'den betikle üretilir; her biri 30 KB'ın altında.
- `Polygo-logo.png` (3.8 MB) silinir; `site.webmanifest` adı, renkleri ve ikonları güncellenir.

### 4. Kabuk

- **Menü:** solda logo. Ortada Missions, Explorer, Vocabulary, Pricing; aktif sayfa `aria-current="page"` ve altı çizili sun şerit.
  - Sağda, oturum varsa XpBadge ve hesap menüsü (Dashboard, Sign out).
  - Misafir için "Log in" + "Save progress".
  - Oturumsuz ziyaretçi için "Log in" + "Start free".
  - Token/coin göstergesi kalkar (ürün artık token satmıyor).
  - Faz 1'deki kırılma noktaları korunur: 1280 px altında hamburger.
- **Alt bilgi:** logo; bağlantılar Missions, Explorer, Pricing, About, Contact, Privacy, Terms; telif satırı. Uydurma kuruluş veya ofis bilgisi yok. Privacy ve Terms mevcut `LegalModal`'ı açmaya devam eder; modal yeni Modal bileşenine geçer.
- "FRIDAY FLASH SALE" şeridi kalkar.

### 5. Ana sayfa (baştan yazılır)

1. **Hero:**
   - Başlık "Speak it. Play it. **Level up.**", vurgu `grape` mark ile.
   - Bir cümlelik açıklama.
   - Butonlar: `primary` "Start a mission" (`/missions`) ve `secondary` "Explore the world" (`/explorer`).
   - Sağda büyük Poly ve örnek bir görev balonu (statik).
2. **Üç kart:** AI Missions, World Explorer, My Vocabulary. Her birinde ikon, iki satır açıklama ve bağlantı.
3. **Nasıl çalışır:** 4 adım. Konuş → anında geri bildirim al → XP kazan → Poly seninle büyür.
4. **Dürüst kapanış:** "Free to start. No card, no account needed." ve "Start a mission" butonu.

Yorumlar, eğitmenler, fiyat bölümü ve rakam iddiaları kalkar.

### 6. Fiyatlandırma (`/pricing`)

- **Free:**
  - "10 AI turns a day as a guest, 60 with a free account".
  - All missions & tracks, World Explorer, vocabulary & readings, XP, levels & streaks.
  - Buton: "Start free".
- **Pro** (`grape` kart, "Coming soon" çipi, pasif buton):
  - Maddeler "Planned" başlığı altında: more daily AI turns, extra mission tracks, Poly outfits.
  - Fiyat yazılmaz.
- Kısa SSS: "Is it really free?", "What counts as an AI turn?".

### 7. Kaldırılanlar ve yönlendirmeler

- `BrowseView`, `PackagesView`, `GiftsView` ve App'teki `handleBook` kalkar. `data.ts` içindeki eğitmen ve yorum verileri, kullanılmayan importlar da kalkar.
- Eski adresler: `/tutors` → `/`; `/packages` ve `/gifts` → `/pricing` (`replace`).
- `View` tipinden ve `VIEW_PATHS`'ten `browse`, `packages`, `gifts` çıkar; routes testi güncellenir.
- Panelde `lessons` sorgusu ve ders kartları kalkar. Tablo veritabanında hiç oluşturulmadı; migration gerekmez.
- `LegalViews` içindeki "Enterprise…" iddiası ve benzeri metinler sade, doğru metinlerle değişir.

### 8. Giriş sayfası

Kabuğun parçası sayılır: Button/Card/Input stiline geçer. Faz 1 davranışı (`?next`, `?mode`, misafir yükseltme) aynen korunur.

### 9. Bildirim geçişi

19 çağrı şöyle dönüşür:
- Bilgi/başarı → `toast.success`.
- Hata → `toast.error` (kalıcı) ya da alan altında satır içi hata.
- Silme onayı → `useConfirm`.
- Kelime/hedef girişi için `prompt` → Modal içinde form.

## Doğrulama

- **Birim testleri:**
  - Kontrast testi: token haritasındaki izinli metin/zemin çiftlerinin hepsi ≥ 4.5 olmalı (hesaplama fonksiyonu test edilir).
  - Toast kuyruğu ve süre mantığı: hata kalıcı, en fazla 3.
  - `useConfirm` çözümü.
  - Rotalar: yeni yol seti ve eski adres yönlendirmeleri.
- **Smoke'a eklenenler:**
  - `/tutors`, `/packages`, `/gifts` yönlendirmesi.
  - Ana sayfadaki "Start a mission" → `/missions`.
  - `/pricing`'te Pro butonu `disabled`.
  - Hiçbir sayfada `dialog` olayı (alert/confirm) yok: `page.on('dialog')` → hata.
  - Klavye: Tab ile ilk odaklanan öğede görünür odak halkası.
- **Boyut kontrolleri:** `public/` altında 100 KB'tan büyük görsel yok; derlemede `Polygo-logo.png` yok.
- **Görsel kontrol:** ana sayfa, fiyatlandırma ve giriş sayfasının 375 / 768 / 1280 / 1440 px ekran görüntüleri kullanıcıya gösterilir.

## Builder'a bırakılanlar

- Bileşen dosya düzeni ve prop adları.
- Ana sayfa ve fiyatlandırma metinlerinin son hali (yukarıdaki anlam ve kurallar içinde).
- Poly başının SVG çizimi (mevcut `PolyCompanion` şekil ve renklerinden türetilir).
- Animasyon ayrıntıları.
- PNG üretimi için araç seçimi.
- Faz 3'e kalan ekranlarda token değişikliğinin yarattığı küçük taşmaları düzeltmek (yalnızca kırık görünenler).

## Benim kararlarım (kontrol et)

- Pro maddeleri ("more daily AI turns, extra mission tracks, Poly outfits") "Planned" olarak yazılır, fiyat yazılmaz.
- Token/coin göstergesi menüden kalkar.
- Eski pazar yeri adresleri 404 yerine ilgili sayfaya yönlendirilir.
- Giriş sayfası Faz 2'de yeniden stillenir (Faz 3 listesinde yoktu).
- Plus Jakarta Sans ve Press Start 2P kaldırılır; `font-game` Space Grotesk'e döner. Görevler ekranındaki yazılar Faz 3'ü beklemeden değişir.
- Pembe zeminde beyaz metin yasak; gerekirse `pop-strong` kullanılır.
