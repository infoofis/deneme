# İlaçTakip

Basit iki rollü (ADMIN, ECZACI) eczane takip uygulaması. Monorepo içinde NestJS API ve Next.js web istemcisi bulunur.

## Depo konumu
- Bu çalışma ortamında proje kök dizini `/workspace/deneme` altındadır. Klasörün içinde `apps/api` (NestJS API) ve `apps/web` (Next.js) alt dizinleri ile `docker-compose.yml` ve diğer destek dosyaları bulunur.
- Projeyi başka bir makineye taşırken bu kökü koruyacak şekilde `git clone <repo-url>` veya ZIP indirip açmanız yeterlidir.

## Hızlı Başlangıç

1. Bağımlılıklar: `pnpm install` (veya `npm install`).
2. PostgreSQL: `docker-compose up -d` ile lokal veritabanını ayağa kaldırın.
3. Ortam değişkenleri:
   - `apps/api/.env.example` ve `apps/web/.env.example` dosyalarını `.env` veya `.env.local` olarak kopyalayıp düzenleyin.
   - API için `ADMIN_EMAIL` ve `ADMIN_PASSWORD` değerleri ilk admin kullanıcısını otomatik oluşturur.
4. Geliştirme servisleri:
   - API: `pnpm dev:api` (varsayılan http://localhost:3001)
   - Web: `pnpm dev:web` (varsayılan http://localhost:3000)

## Kimlik Doğrulama
- `POST /auth/login` endpointi email/şifre ile JWT üretir ve rol bilgisini döner.
- `GET /auth/me` mevcut kullanıcıyı döner.
- ECZACI istekleri JWT içindeki `pharmacyId` ile otomatik scope edilir; ADMIN tüm eczaneleri yönetebilir.

## OTP Akışı
1. ADMIN `/admin/pharmacies/initiate` ile OTP gönderip geçici kayıt oluşturur.
2. `/admin/pharmacies/verify` OTP doğrulayıp eczane ve ECZACI hesabını açar.
3. `/admin/pharmacies/resend-otp` 60 sn aralık ve max 3 tekrar limitiyle OTP yeniler.

## Ön Yüz
- `/login`: giriş ve rol bazlı yönlendirme.
- `/admin/pharmacies`: eczane listesi, ekleme (OTP akışı), düzenleme, silme.
- `/eczaci/patients`: hasta listesi ve ekleme.
- `/eczaci/patients/[id]`: hasta detay ve takip kalemleri ekleme/güncelleme.

## Güvenlik Notu
- Tokenlar demo için `localStorage` üzerinde tutulur. Üretim için httpOnly cookie önerilir.
- API tüm ECZACI isteklerinde `pharmacyId` kontrolü yapar.

## Komutlar
- `pnpm build`: API ve web derler.
- `pnpm dev:api` / `pnpm dev:web`: servisleri geliştirici modunda başlatır.
