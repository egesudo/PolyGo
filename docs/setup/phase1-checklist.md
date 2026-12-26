# Faz 1 — Kurulum kontrol listesi

Kod tarafı hazır; aşağıdakiler yalnızca senin hesaplarından yapılabilir. Sırayla ilerle.

## 1. Supabase projesini geri aç (veya yenisini kur)

`kghosyhfubdaeufkbwfl.supabase.co` adresi şu an DNS'te çözülmüyor: proje büyük olasılıkla **duraklatılmış** (ücretsiz plan, uzun süre kullanılmayınca) ya da silinmiş.

- [ ] [supabase.com/dashboard](https://supabase.com/dashboard) → projeyi aç → **Restore project**.
- [ ] Proje yoksa yeni proje kur; **Project Settings → API**'den URL ve anon (publishable) anahtarını al. Bunları Vercel'de `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` olarak gir (adım 6).

## 2. Veritabanı şemasını uygula

**SQL Editor → New query**:

- [ ] Mevcut proje: `supabase/migrations/20261225000000_foundation.sql` dosyasının tamamını yapıştır → **Run**. İki kez çalıştırmak güvenli; hiçbir veri silinmez.
- [ ] Yeni proje: bunun yerine `supabase_schema.sql` (migration + görev senaryoları).
- [ ] Kontrol: **Table Editor**'da `xp_events`, `ai_usage`, `learning_goals`, `user_vocabulary`, `saved_readings` tabloları görünüyor; **Database → Functions**'da `award_xp`, `consume_ai_quota`, `handle_new_user` var.

## 3. Misafir oturumu ve hesap bağlama

**Authentication → Sign In / Providers** (veya **Auth Settings**):

- [ ] **Allow anonymous sign-ins** → açık.
- [ ] **Allow manual linking** → açık (misafirin Google ile hesabını bağlaması için gerekli).
- [ ] **Google** sağlayıcısı açık ve Client ID/Secret girili.
- [ ] İsteğe bağlı: **Attack Protection → CAPTCHA** (anonim girişleri kötüye kullanıma karşı korur).

## 4. Yönlendirme adresleri

**Authentication → URL Configuration**:

- [ ] **Site URL**: `https://polygoapp.com`
- [ ] **Redirect URLs**'e ekle:
  - `https://polygoapp.com/**`
  - `https://www.polygoapp.com/**`
  - `https://*-ege-kayas-projects-77206d3c.vercel.app/**` (Vercel önizlemeleri)
  - `http://localhost:3000/**` (yerel geliştirme)

Google girişi artık açılır pencere yerine tam sayfa yönlendirme kullanıyor; `auth-callback.html` silindi.

## 5. Gemini anahtarını yenile

Eski anahtar tarayıcı paketine gömülüydü, yani herkese açıktı.

- [ ] [aistudio.google.com/apikey](https://aistudio.google.com/apikey) → eski anahtarı **sil**.
- [ ] Yeni anahtar oluştur (bir sonraki adımda kullanacaksın; hiçbir dosyaya yazma).

## 6. Vercel ortam değişkenleri

**Vercel → Proje → Settings → Environment Variables**:

- [ ] `GEMINI_API_KEY` = yeni anahtar — **Production** ve **Preview**.
- [ ] `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` — proje değiştiyse güncelle.
- [ ] `VITE_GEMINI_API_KEY` veya başka eski Gemini değişkeni varsa **sil**.
- [ ] İsteğe bağlı: `GEMINI_MODEL` (varsayılan `gemini-3-flash-preview`).
- [ ] **Deployments → Redeploy** (değişkenler yalnızca yeni derlemede devreye girer).

## 7. Önizlemede dene

PR'ın Vercel önizleme adresinde:

- [ ] Gizli pencerede `/missions` → bir görev başlat → AI cevap veriyor (misafir oturumu kendiliğinden açılır).
- [ ] Görevi bitir → XP artıyor, Poly kutluyor; sayfayı yenile → XP aynı kalıyor.
- [ ] Aynı görevi bitirmeyi tekrar dene → XP ikinci kez eklenmiyor.
- [ ] `/explorer` → bir ülke seç → makale geliyor; quizde ≥%60 → +100 XP.
- [ ] Misafirken menüde **Save progress** → kayıt ol → e-postayı onayla → XP korunmuş.
- [ ] Google ile giriş → `/dashboard`'a dönüyor.
- [ ] `/explorer` adresinde sayfayı yenile → sayfa açılıyor (404 değil).
- [ ] 800 px ve 1100 px genişlikte menü (hamburger) görünüyor.
- [ ] Tarayıcı geliştirici araçları → **Sources**/**Network**: JS dosyalarında `generativelanguage` ya da Gemini anahtarı yok.
- [ ] Misafir olarak AI'ı 10 kez kullan → 11. istekte "Create a free account" mesajı.

Takılırsan hangi adımda olduğunu ve ekrandaki hata mesajını yaz.
