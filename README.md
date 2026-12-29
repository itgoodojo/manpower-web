# Sigma Manpower — website

Website brand **MANPOWER** (`manpower.sigma-talenta.com`) di bawah Sigma Talenta Group.
Next.js 16 (App Router, Turbopack, `output: "standalone"`), React 19, Tailwind v4, shadcn/ui,
bilingual English (`/en`) dan Bahasa Indonesia (`/id`).

Positioning: solusi tenaga kerja **dan** business process outsourcing — Project / Seasonal
Manpower Outsourcing, RPO, Employer of Record (EOR), dan BPO. Konten (layanan, artikel,
industri, FAQ, halaman, klien, tim) diambil dari API pusat `sigma-talenta-api` dengan header
`X-Product: MANPOWER`. Repo ini hanya menyimpan UI, dictionary (`src/i18n/dictionaries/`),
aset brand, Lottie 404, dan salinan panduan admin.

## Menjalankan

```bash
cp .env.example .env.local   # isi NEXT_PUBLIC_API_URL & NEXT_PUBLIC_SITE_URL
npm install
npm run dev                  # http://localhost:3000
```

### Dev env lokal: API `:3000` vs `:4200`, FE `:3001`, rebuild

API pusat (`../sigma-talenta-api`) **default dev di `:3000`** (`npm run dev`), sementara
`.env.local` repo ini memakai **`NEXT_PUBLIC_API_URL=http://localhost:4200`** agar tidak bentrok
dengan app lain di port 3000. Pilih salah satu pola dan konsisten:

- **Pola QA (dipakai review):** API di `:4200`, FE build produksi di `:3001`.
  ```bash
  # repo sigma-talenta-api — API hidup di :4200
  PORT=4200 NODE_ENV=development npx tsx src/server.ts
  # repo ini — .env.local: NEXT_PUBLIC_API_URL=http://localhost:4200,
  # NEXT_PUBLIC_SITE_URL=http://localhost:3001
  npm run build && npx next start -p 3001
  ```
- **Pola dev biasa:** API di `:3000` (`npm run dev` di repo API), lalu ubah
  `NEXT_PUBLIC_API_URL=http://localhost:3000` di `.env.local` dan **rebuild** FE.

`NEXT_PUBLIC_API_URL` dan `NEXT_PUBLIC_SITE_URL` **di-inline saat build** — override env pada
`next start`/`next dev` setelah build tidak berlaku; ubah nilainya berarti `npm run build` ulang
(di Docker/Dokploy kirim sebagai build args). Default di `src/lib/env.ts`:
`https://api.sigma-talenta.com` dan `http://localhost:3000`.

Catatan rebuild:

- `next build` mengambil data publik dari API (home, layanan, artikel, sitemap), jadi **API harus
  hidup saat build**. Bila API mati saat build, halaman list/detail akan memakai state kosong /
  notice unavailable.
- Server `next start` membaca `.next`; hentikan dulu server di port yang sama sebelum
  `npm run build`, lalu jalankan lagi (`npx next start -p 3001`). Jangan jalankan `next build`
  bersamaan dengan `next dev` di folder ini.
- `next start` mencetak peringatan `"next start" does not work with "output: standalone"` —
  untuk lokal tetap berfungsi; di produksi pakai `node server.js` (lihat bagian Deploy).

### QA dengan data CMS

Konten publik berasal dari DB dev API (scope `X-Product: MANPOWER`). Siapkan minimal:

1. 4 layanan resmi + lead type `MANPOWER_CONTACT` — jalankan seeder di repo API:
   `NODE_ENV=development npx sequelize-cli db:seed --seed 20261225000001-sync-manpower-services.js`
   dan `...20261225000002-seed-manpower-lead-type.js`. Form `/contact` hanya tampil bila lead type
   `MANPOWER_CONTACT` ACTIVE.
2. Landing page `/pages/b2b`: baris `landing_pages` slug `b2b` status `PUBLISHED` (dev sudah ada).
3. Untuk menguji marquee sektor / halaman industri, tambah industri sementara lewat admin API
   (`POST /api/admin/industries` dengan `Authorization: Bearer <token-admin>` dan
   `X-Product: MANPOWER`; login `POST /api/auth/login`), lalu **hapus kembali** setelah uji.
4. Setelah data QA dihapus: **hentikan server, `rm -rf .next`, lalu `npm run build`** — fetch
   cache Next (`revalidate: 60`) dan prerender manifest bisa masih menyimpan slug/data QA dari
   build sebelumnya (route QA tetap muncul di manifest walau 404 saat runtime; jumlah halaman
   build membengkak). Build bersih setelah data final: 51 halaman statis, sitemap 25 `<loc>`.

Perintah kualitas sebelum commit/deploy:

```bash
npx tsc --noEmit -p tsconfig.json
npm run lint                 # 0 error
npm run build
```

### Environment

| Variabel | Contoh | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:4200` / `https://api.sigma-talenta.com` | Base URL API pusat (tanpa garis miring akhir). Rewrite `/uploads/*` memakai nilai ini. |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3311` / `https://manpower.sigma-talenta.com` | Origin publik untuk canonical, hreflang, OG, sitemap, JSON-LD. |

`src/proxy.ts` mengarahkan path tanpa prefix bahasa ke locale (`NEXT_LOCALE` cookie →
`Accept-Language` → `en`), menjaga `/admin/*` (kecuali `/admin/login` dan
`/admin/reset-password`), membiarkan `/pages/[slug]` di root, dan menyet header `x-pathname`
(konteks locale untuk 404 global).

## Cara data diambil

Semua lewat `src/lib/api.ts` (otomatis mengirim `X-Product: MANPOWER`):

- `getPublic<T>(path, tags?)` / `getPublicList<T>(path, tags?)` — RSC publik, ISR `revalidate: 60`
  + cache tag diturunkan dari segmen path (`/services/...` → `services`, `/articles/...` →
  `articles`, `/industries/...` → `industries`, `/faqs/...` → `faqs`, `/clients` → `clients`).
  Server action admin memanggil `revalidateTag(tag, { expire: 0 })` sehingga perubahan langsung
  tampil; perubahan data di luar repo ini tampil paling lambat 60 detik.
- `apiFetch<T>` / `apiFetchList<T>` — request terautentikasi (cookie `token`, 8 jam) untuk server
  action dan halaman admin; 401 → `/admin/login`.
- `postPublic<T>` — submit form lead (`POST /api/public/leads`).
- Media: URL R2 disimpan absolut; URL lokal `/uploads/...` diproxy rewrite `next.config.ts` ke
  origin API (`mediaUrl()` di `src/lib/media.ts`). Upload: `POST /api/admin/media` (multipart
  field `file`, maks 10 MB).

Endpoint publik yang dipakai: `/api/public/services` (+ `/:slug`), `/api/public/articles`
(+ `/:slug`), `/api/public/industries` (+ `/:slug`), `/api/public/faqs`, `/api/public/pages/:slug`,
`/api/public/clients`, `/api/public/team`, `/api/public/lead-types`, `POST /api/public/leads`.
Kontrak lengkap: `docs/API-GUIDE.md`.

## Konten & sumber kebenarannya

### Layanan resmi (4, urut 1–4)

| # | Judul | Slug |
|---|---|---|
| 1 | Project / Seasonal Manpower Outsourcing | `project-seasonal-manpower-outsourcing` |
| 2 | Recruitment Process Outsourcing (RPO) | `recruitment-process-outsourcing-rpo` |
| 3 | Employer of Record (EOR) | `employer-of-record` |
| 4 | Business Process Outsourcing (BPO) | `business-process-outsourcing-bpo` |

Situs menampilkan apa pun yang dikembalikan `GET /api/public/services?limit=100` (`ACTIVE`, urut
`sortOrder`). `short_description` netral turunan nama layanan; `description` dibiarkan `NULL`
sampai ada materi resmi di CMS (halaman detail menampilkan ringkasan netral).

Sinkronisasi di backend (repo `sigma-talenta-api`):

- Seeder layanan: `seeders/20261225000001-sync-manpower-services.js` — insert 4 layanan resmi
  dengan ID tetap `3f000000-0000-4000-8000-000000000001..4`, nonaktifkan 8 slug lama MANPOWER.
  **Catatan slug EOR:** seed lama MANPOWER memakai slug `employer-of-record` yang sama dengan
  layanan resmi #3. Seeder memindahkan baris lama itu ke `employer-of-record-legacy` (INACTIVE,
  tidak dihapus) sebelum meng-insert EOR resmi, jadi hasil akhirnya tetap 4 ACTIVE + 8 INACTIVE
  dan menjalankan ulang seeder tidak menimpa edit CMS (`ON CONFLICT DO NOTHING`).
- Seeder lead type: `seeders/20261225000002-seed-manpower-lead-type.js` — membuat
  `MANPOWER_CONTACT` (scope produk MANPOWER) untuk form kontak/landing.

```bash
NODE_ENV=development npx sequelize-cli db:seed --seed 20261225000001-sync-manpower-services.js
NODE_ENV=development npx sequelize-cli db:seed --seed 20261225000002-seed-manpower-lead-type.js
# undo (balik ke 8 slug lama + hapus lead type bila belum ada lead):
NODE_ENV=development npx sequelize-cli db:seed:undo --seed 20261225000001-sync-manpower-services.js
```

Seeder hanya untuk dev/DB baru. **Produksi** disinkronkan lewat admin situs ini (scope MANPOWER):

1. `/admin/services` — ubah baris lama **Employer of Record (EOR)** (`employer-of-record`) menjadi
   layanan resmi: judul `Employer of Record (EOR)`, ringkasan netral, `sortOrder` 3, status
   `ACTIVE`, biarkan deskripsi kosong sampai ada materi resmi.
2. Buat 3 layanan resmi lain (Project / Seasonal Manpower Outsourcing, RPO, BPO) dengan
   `sortOrder` 1, 2, 4, status `ACTIVE`.
3. Nonaktifkan 7 layanan lama non-resmi: `payroll-outsourcing`, `hr-operations-outsourcing`,
   `manpower-outsourcing`, `engineering-technical-services`, `housekeeping-services`,
   `security-services`, `cleaning-services`.

Alternatif API: `POST/PUT /api/admin/services` dengan header `X-Product: MANPOWER` (token admin).
Admin console pusat `sigma-talenta-web` tidak punya menu Services — modul konten brand ada di
admin situs ini.

### Form lead (`MANPOWER_CONTACT`)

`/contact` dan landing `/pages/[slug]` memakai form lead general B2B (`src/components/site/lead-form.tsx`
+ server action `src/actions/leads.ts`, zod + honeypot `website`). Halaman mengecek
`GET /api/public/lead-types`; form hanya tampil bila ada lead type `MANPOWER_CONTACT` berstatus
`ACTIVE`. Bila belum ada, tampil catatan + tautan email `solutions@sigma-talenta.com`.

Produksi (admin console pusat belum punya menu lead type): buat lewat API dengan token admin —

```bash
curl -X POST "$API/api/admin/lead-types" \
  -H "Authorization: Bearer <token-admin>" -H "X-Product: MANPOWER" \
  -H "Content-Type: application/json" \
  -d '{
    "code": "MANPOWER_CONTACT",
    "name": "Manpower Business Enquiry",
    "description": "General B2B enquiries from the Sigma Manpower website (contact form and landing pages).",
    "fieldSchema": {
      "core": { "emailRequired": true },
      "fields": [
        { "key": "company", "label": "Company", "type": "string", "required": false, "maxLength": 200 },
        { "key": "interest", "label": "Service of interest", "type": "enum", "required": false,
          "options": ["PROJECT_SEASONAL", "RPO", "EOR", "BPO", "GENERAL"] }
      ]
    },
    "sortOrder": 1,
    "status": "ACTIVE"
  }'
```

`field_schema` harus sama dengan yang dikirim FE (`details.company`, `details.interest`), karena
API menolak key `details` yang tidak dikenal. Lead masuk ke menu Leads admin pusat
(`sigma-talenta-web`), bukan di admin situs ini. Rate limit publik: 5 kiriman / 10 menit / IP.

### Landing pages (`/pages/[slug]`)

- Route khusus landing di root, tanpa prefix bahasa (English-only): `src/app/(landing)/pages/[slug]/page.tsx`
  (`force-dynamic`, membaca `GET /api/public/pages/:slug`, wajib `PUBLISHED`).
- Komponen hand-coded per slug di `src/landing-pages/` dan didaftarkan di
  `src/landing-pages/index.ts` (`LANDING_PAGES`). Contoh: slug `b2b` → `src/landing-pages/b2b.tsx`
  (hero + papan 4 layanan, 4 kartu model, timeline, form enquiry, footer).
- Hero memakai `title` dan `seo_description` dari baris CMS; isi penawaran/audiens ada di
  komponen. Untuk halaman baru: buat komponen, tambah entry di `LANDING_PAGES`, lalu buat baris
  `landing_pages` (admin `/admin/pages`, slug sama, status `PUBLISHED`).
- `seo_title` di CMS **jangan** memuat nama brand — template menambahkan `| Sigma Talenta Manpower`
  (contoh benar: `Manpower for Business`).
- Saat ini baris `b2b` di dev berisi copy DRAFT; penawaran & audiens final ditulis owner.

### Artikel, klien, tim

- Artikel: `GET /api/public/articles` (hanya `PUBLISHED`), HTML tersanitasi editor Tiptap dalam
  wrapper `.rich-text`. Dwibahasa: English di `title`/`excerpt`/`content`, Indonesia di
  `titleId`/`excerptId`/`contentId`; `/id` memakai field Indonesia bila terisi dan fallback ke
  English **per field** (`src/lib/article-locale.ts#localizeArticle`). Daftar `/en|id/articles`
  berpaginasi 9 (`?page=` invalid/di luar jangkauan di-redirect ke daftar).
- Klien: home menampilkan `GET /api/public/clients?limit=100` (ACTIVE milik MANPOWER). Bila daftar
  kosong/gagal, section klien **disembunyikan** — tidak memakai logo brand lain.
- Tim: section tim di `/about-us` hanya tampil bila `GET /api/public/team` berisi (dikelola di
  admin pusat `sigma-talenta-web`).

### Aset brand & 404

- `public/brand/manpower/`: `horizontal.svg`, `stacked.svg`, `emblem.svg` + pasangan `*-dark.svg`
  (sumber: `sigma-talenta-web/public/brand/manpower/`), plus `logo-512.png`. Ikon/favicon/manifest
  dibuat dari `emblem.svg` di atas tile `#f4f8f6` (`src/app/icon.svg`, `public/favicon*`,
  `public/apple-touch-icon.png`, `public/android-chrome-*.png`). `BrandLogo` menukar light/dark.
- Token warna Manpower di `src/app/globals.css` (`.site-theme` + `.admin-theme`; biru TSN
  `#002881`/`#7A93F2`, aksen `#b8502c`/`#ff9a7c`, flame `#DA0000`/`#FF7A70`).
- 404 global: `experimental.globalNotFound: true` + `src/app/global-not-found.tsx` (locale dari
  header `x-pathname` yang diset `proxy.ts`) + `src/components/global-not-found-content.tsx` +
  `src/components/not-found-view.tsx` + `src/components/lottie-visual.tsx` +
  `public/lottie/lost-page.json` / `lost-page-dark.json` (recolor Manpower). Lottie memakai
  `lottie-web`, menghormati `prefers-reduced-motion`, pause saat off-screen (IntersectionObserver),
  dan ikut tema. `(site)/[locale]/not-found.tsx` (client, `useI18n`) dan `(landing)/not-found.tsx`
  memakai view yang sama. `global-not-found.tsx` juga mengatur `generateMetadata` per locale.

## Admin & pengelolaan konten

Konten khusus brand MANPOWER dikelola di admin situs ini (`/admin`, bahasa Inggris):

- `/admin/login`, `/admin/reset-password?token=…` (link reset dari admin pusat; halaman dibuka
  tanpa sesi), `/admin` (dashboard: statistik + recent activity + quick actions termasuk panduan).
- Articles (Tiptap, tab English/Bahasa Indonesia, 6 hidden canonical input, badge `EN`/`EN·ID`,
  slug otomatis), Pages (SEO/OG + `DRAFT|PUBLISHED|ARCHIVED`), Services, Industries, FAQs
  (`sortOrder` + `ACTIVE|INACTIVE`), Media (upload + picker + copy URL), Activity (scope peran),
  Account (profil + ganti password).
- SUPER_ADMIN saja: Users (rute `/admin/admins`, label UI **Users** — buat/edit, reset link
  sekali pakai 24 jam, aktif/nonaktifkan tanpa hard delete) dan Products (read-only untuk 4 brand;
  metadata/status produk diurus tim pusat).
- Sidebar collapsible (ikon 48px, cookie `sidebar_state`), tema terang/gelap (`sigma-theme`),
  topbar `ThemeToggle` + `UserMenu`.
- Password (semua jalur) memakai satu modul `src/lib/password.ts` + zod `.refine` + validator BE:
  minimal 8 karakter dengan huruf kecil, huruf besar, angka, dan karakter khusus.

**Admin console pusat `sigma-talenta-web` `/admin`** mengelola brands, clients, team, leads, media
bersama, users, articles, dan panduan grup — bukan modul Services/Pages/Industries/FAQs. Jangan
membangun ulang CMS/uploader/inbox lead di repo ini.

### Panduan admin + PDF

`/admin/panduan` (Bahasa Indonesia) merender `src/content/admin-guide.json` (wrapper tipe di
`src/content/admin-guide.ts`): TOC sticky + chip mobile, blok paragraf/langkah/bullet/flow/tabel
dampak/callout/FAQ, tombol **Download PDF** ke `public/docs/panduan-admin-sigma-manpower.pdf`,
print CSS `@media print` + `.no-print` + `.panduan-print`. Setelah mengubah JSON, regenerasi PDF:

```bash
node scripts/generate-admin-guide-pdf.mjs   # butuh Chrome/Chromium; CHROME_BIN bisa di-override
```

PDF adalah file statis, jadi runtime/deploy tidak butuh Chrome.

## Struktur singkat

```
src/app/(site)/[locale]/          halaman publik bilingual: home, about-us, services (+[slug]),
                                  industries (+[slug]), articles (+[slug]), faqs, contact,
                                  privacy-policy, error.tsx, not-found.tsx
src/app/(landing)/                layout, not-found, pages/[slug] (root, English-only)
src/app/(admin)/admin/            admin brand-scoped: login, reset-password, dashboard, articles,
                                  pages, services, industries, faqs, media, activity, admins,
                                  products, account, panduan
src/app/global-not-found.tsx      global 404 (memakai x-pathname → locale)
src/components/site/              operations-board, engagement-card, process-timeline,
                                  sector-marquee, tag-groups, article-rows, faq-accordion,
                                  cta-band, inner-hero, breadcrumb, pagination, detail-sidebar,
                                  share-buttons, site-empty, lead-form
src/components/layout/            RootShell, SiteHeader, SiteFooter, BrandLogo, Container
src/components/admin/             komponen admin (form-controls, rich-text-editor, media-picker, ...)
src/landing-pages/                LANDING_PAGES map + komponen landing (b2b.tsx)
src/actions/                      server action: articles, pages, services, industries, faqs,
                                  media, auth, admins, reset-password, leads
src/lib/                          api, auth, env, errors, form, admin, content, media,
                                  article-locale, slug, types, utils, seo, schema, fonts,
                                  password, format
src/content/                      admin-guide.json + admin-guide.ts
src/i18n/                         config, provider, dictionaries/{en,id}.json (wajib sinkron)
scripts/                          generate-admin-guide-pdf.mjs (JSON → PDF headless Chrome)
docs/                             rencana, kontrak API, brand colors, deploy env, review batch
```

## Deploy

`Dockerfile` + `entrypoint.sh` menjalankan output standalone (`node server.js`, `PORT=3000`,
`HOSTNAME=0.0.0.0`, healthcheck `GET /`). `NEXT_PUBLIC_API_URL` dan `NEXT_PUBLIC_SITE_URL` wajib
dikirim sebagai **build args** (default Dockerfile: `https://api.sigma-talenta.com` dan
`https://manpower.sigma-talenta.com`). Dokploy: domain `manpower.sigma-talenta.com` (FE) dan
pastikan origin ini ada di `CORS_ORIGINS` API; `NEXT_PUBLIC_API_URL` mengarah ke API produksi.
Catatan lengkap (prasyarat data/seeder, setting Dokploy, smoke test pasca-deploy, operasional,
rollback): `docs/DEPLOY-MANPOWER.md`.

Catatan operasional:

- Setelah katalog layanan (atau data yang di-prerender) berubah, atau setelah mengaktifkan
  `globalNotFound`, build inkremental bisa mempertahankan HTML/404 lama — pindahkan `.next` ke
  folder sementara lalu build bersih. Hal yang sama berlaku setelah data QA (mis. industri
  sementara) dihapus: fetch cache Next bisa membawa slug lama ke `generateStaticParams`.
- `next build` butuh API hidup (fase generate static pages).
- `docs/API-GUIDE.md` adalah kontrak API 4 FE; `docs/BRAND-COLORS.md` palet & logo;
  `docs/DEPLOY-ENV.md` env & deploy seluruh app; rencana & bukti batch:
  `docs/manpower-plan.md`; rencana & bukti polish UI: `docs/polish-plan.md` +
  `docs/review/polish-1/`, `docs/review/polish-2/`, `docs/review/polish-3/`; screenshot review
  Batch 3: `docs/review/batch-3/`.
