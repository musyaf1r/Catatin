# Catatin

**Catatin** adalah aplikasi pencatatan keuangan usaha harian untuk UMKM, warung, toko, dan usaha rumahan. Pengguna dapat mencatat pemasukan, belanja stok, serta utang melalui teks atau suara, lalu melihat ringkasan kesehatan usaha dalam satu dashboard.

![Preview dashboard Catatin](public/dashboard-preview.png)

## Fitur Utama

- Pendaftaran dan login akun berbasis email serta kata sandi.
- Catatan harian untuk pemasukan, belanja stok, dan utang; frasa seperti `bayar utang`, `melunasi` (termasuk `melunasi utang`), `menyelesaikan utang`, `menutup tagihan`, atau `menyicil utang` mengurangi total utang.
- Input transaksi melalui formulir, input teks, atau Web Speech API.
- Parser bahasa Indonesia untuk nominal seperti `350 ribu`, `1,5 juta`, `20k`, dan `Rp1.500.000`.
- Ringkasan berdasarkan periode 1 hari, 1 minggu, 1 bulan, 1 tahun, atau semua waktu.
- Grafik pemasukan, belanja, utang, dan nilai bersih.
- Donut ringkasan penggunaan uang masuk.
- Analisis kesehatan usaha:
  - **Sehat:** belanja dan utang maksimal 60% dari pemasukan.
  - **Perlu perhatian:** belanja dan utang di atas 60% hingga 80% dari pemasukan.
  - **Bahaya:** belanja dan utang di atas 80% dari pemasukan.
- Rincian harian, hari untung/rugi, penjualan tertinggi, dan streak pencatatan.
- Fitur tutup hari dan reset catatan hari ini.
- Tampilan responsif untuk desktop dan mobile.
- Dukungan mode terang dan gelap mengikuti preferensi sistem.

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js 16 App Router |
| UI | React 19 |
| Bahasa | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| Icon | Lucide React |
| Database | PostgreSQL |
| ORM | Prisma 7 |
| PostgreSQL adapter | Neon Serverless Adapter |
| Autentikasi | Sesi cookie HMAC + kata sandi scrypt |
| Input suara | Web Speech API |
| Testing | Node.js test runner |
| Font | Ubuntu melalui `next/font` |

## Struktur Direktori

```text
app/
  actions.ts          # Server action autentikasi dan penyimpanan catatan
  page.tsx            # Landing page
  dashboard.tsx       # Dashboard interaktif
  catatan/page.tsx    # Halaman server yang mengambil catatan pengguna
  login/              # Halaman dan formulir login/registrasi
  chart.tsx           # Grafik analitik
  donut.tsx           # Grafik pembagian pemasukan
  quick-demo.tsx      # Demo parser dan talk-to-text
lib/
  crypto.ts           # Hash password dan token sesi
  db.ts               # Konfigurasi Prisma dan database
  record.ts           # Parser, perhitungan, periode, dan validasi
  session.ts          # Penyimpanan sesi melalui cookie
prisma/
  schema.prisma       # Model database
  migrations/         # Migrasi database
public/               # Logo, ilustrasi, dan preview aplikasi
```

## Model Data

### User

- `id`
- `email`
- `name`
- `shopName`
- `passwordHash`
- `createdAt`
- Relasi ke banyak `DailyRecord`

### DailyRecord

- `id`
- `userId`
- `date` dalam format `YYYY-MM-DD`
- `income`: total pemasukan harian
- `spending`: total belanja stok harian
- `debt`: perubahan bersih utang harian; pembayaran utang dicatat sebagai nilai negatif
- `closed`: status hari telah ditutup

Satu pengguna hanya memiliki satu catatan untuk setiap tanggal melalui constraint unik `userId + date`.

## Cara Kerja Perhitungan

Nilai bersih dihitung sebagai:

```text
Nilai bersih = pemasukan - belanja stok - utang
```

Margin bersih dihitung sebagai:

```text
Margin bersih = (pemasukan - belanja stok - utang) / pemasukan x 100%
```

Status kesehatan menggunakan total belanja dan utang terhadap pemasukan:

```text
Rasio kewajiban = (belanja stok + utang) / pemasukan x 100%
```

Jika belum ada pemasukan tetapi ada belanja atau utang, status usaha akan menjadi **Bahaya**.

## Persyaratan

- Node.js 20 atau lebih baru direkomendasikan.
- npm
- Database PostgreSQL, seperti Neon PostgreSQL
- Browser modern
- Mikrofon dan dukungan Web Speech API jika ingin menggunakan input suara

## Instalasi Lokal

1. Clone repository:

```bash
git clone <URL_REPOSITORY_INI>
cd catatin
```

2. Instal dependency:

```bash
npm install
```

3. Buat file `.env`:

```env
DATABASE_URL="postgresql://..."
DATABASE_URL_UNPOOLED="postgresql://..."
SESSION_SECRET="minimal-32-karakter-rahasia-sesi"
```

`DATABASE_URL` digunakan aplikasi saat runtime. `DATABASE_URL_UNPOOLED` digunakan konfigurasi Prisma CLI untuk migrasi.

4. Jalankan migrasi database:

```bash
npx prisma migrate deploy
```

Untuk lingkungan pengembangan dengan migrasi baru:

```bash
npx prisma migrate dev
```

5. Jalankan aplikasi:

```bash
npm run dev
```

Buka `http://localhost:3000`.

## Perintah NPM

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan Next.js development server |
| `npm run build` | Membuat production build |
| `npm run start` | Menjalankan production build |
| `npm run lint` | Menjalankan ESLint |
| `npm test` | Menjalankan test unit Node.js |
| `npx tsc --noEmit` | Memeriksa tipe TypeScript |
| `npx prisma generate` | Membuat ulang Prisma Client |
| `npx prisma studio` | Membuka pengelola database visual |

Catatan: jika `npm test` gagal memuat file `.ts`, jalankan dengan loader TypeScript yang didukung oleh versi Node yang digunakan atau periksa melalui `npx tsc --noEmit`.

## Alur Penggunaan

1. Pengguna membuka landing page dan memilih **Mulai Gratis**.
2. Pengguna membuat akun atau masuk menggunakan email dan kata sandi.
3. Pengguna dicatat dalam cookie sesi dengan masa aktif satu hari atau 30 hari jika opsi ingat saya aktif.
4. Pengguna mencatat pemasukan, belanja stok, atau utang melalui teks, suara, atau tombol nominal.
5. Server action memvalidasi perubahan lalu menyimpan atau menambah nilainya pada catatan tanggal hari ini.
6. Dashboard membaca seluruh catatan pengguna dan menghitung ringkasan sesuai periode yang dipilih.
7. Pengguna dapat menutup hari untuk menandai catatan harian sebagai selesai.

## Keamanan

- Kata sandi disimpan dalam bentuk hash scrypt beserta salt acak.
- Sesi menggunakan token bertanda HMAC-SHA256.
- Session secret minimal 32 karakter.
- Cookie sesi bersifat `httpOnly`, `sameSite=lax`, dan `secure` pada production.
- Relasi record pengguna dibatasi pada sesi pengguna yang sedang login.
- Record database tidak dapat dihapus melalui API dari pengguna lain.
- Input numerik divalidasi sebagai bilangan bulat aman dalam batas maksimum yang ditentukan.

`DATABASE_URL`, `DATABASE_URL_UNPOOLED`, dan `SESSION_SECRET` tidak boleh dicantumkan dalam repository atau dibagikan ke publik.

## Deployment

Untuk deployment Next.js:

1. Siapkan database PostgreSQL dan jalankan migrasi.
2. Tambahkan variabel `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, dan `SESSION_SECRET` pada platform hosting.
3. Jalankan `npm run build`.
4. Jalankan `npm run start` atau deploy menggunakan platform yang mendukung Next.js.

Pada deployment production, pastikan `SESSION_SECRET` bernilai stabil karena perubahan secret akan membuat seluruh sesi aktif menjadi tidak valid.
