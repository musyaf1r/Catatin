<div align="center">

# 🧾 Catatin

**Catat usaha cukup dengan bicara. Lihat sehat atau tidaknya usahamu dalam sekali pandang.**

Aplikasi pencatatan keuangan harian untuk kantin sekolah dan kampus, warung, toko, usaha rumahan, dan UMKM sejenis.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)

🔗 **[Coba Demo](https://catatin-managent.vercel.app/)** · 📦 **[Repositori GitHub](https://github.com/musyaflr/Catatin)**

![Preview dashboard Catatin](public/dashboard-preview.png)

</div>

---

## 📑 Daftar Isi

- [Kenapa Catatin?](#-kenapa-catatin)
- [Tampilan Aplikasi](#-tampilan-aplikasi)
- [Fitur Utama](#-fitur-utama)
- [Cara Mencatat](#-cara-mencatat)
- [Cara Kerja Perhitungan](#-cara-kerja-perhitungan)
- [Teknologi](#-teknologi)
- [Struktur Direktori](#-struktur-direktori)
- [Model Data](#-model-data)
- [Instalasi Lokal](#-instalasi-lokal)
- [Perintah NPM](#-perintah-npm)
- [Alur Penggunaan](#-alur-penggunaan)
- [Keamanan](#-keamanan)
- [Deployment](#-deployment)
- [Pemecahan Masalah](#-pemecahan-masalah)
- [Batasan dan Rencana Pengembangan](#-batasan-dan-rencana-pengembangan)
- [Tim Pengembang](#-tim-pengembang)

---

## 💡 Kenapa Catatin?

Banyak pengelola kantin sekolah dan kampus, pemilik warung, dan usaha rumahan masih mencatat di buku atau hanya mengandalkan ingatan. Akibatnya, sulit tahu apakah hari ini untung, berapa utang yang tersisa, dan apakah belanja stok sudah terlalu besar.

Catatin dibuat supaya pencatatan **cepat, natural, dan tidak membuat pusing**:

| Masalah | Solusi di Catatin |
| --- | --- |
| Malas mengisi formulir panjang | Ketik atau **ucapkan** transaksi dengan bahasa sehari-hari |
| Bingung menulis nominal | Parser memahami `350 ribu`, `1,5 juta`, `20k`, dan `Rp1.500.000` |
| Tidak tahu usaha sehat atau tidak | Status **Sehat / Perlu perhatian / Bahaya** otomatis |
| Utang menumpuk tanpa terasa | Utang dan pelunasan tercatat terpisah dari belanja |
| Sulit melihat tren | Grafik, rincian harian, dan streak pencatatan |

---

## 🖼️ Tampilan Aplikasi

### Landing page
Demo interaktif talk-to-text langsung di halaman depan, jadi calon pengguna bisa mencoba tanpa mendaftar.

![Landing page Catatin](public/landing-preview.png)

### Masuk dan daftar
Formulir email dan kata sandi dengan opsi **Ingat saya**.

![Halaman login Catatin](public/login-preview.png)

### Dashboard
Ringkasan per periode, kartu uang masuk, belanja stok, utang, dan bersih, grafik analitik, serta donut **Kesehatan Usaha**. Menu samping berisi Dashboard, Ringkasan, Rincian, dan Tutup hari.

![Dashboard Catatin](public/dashboard-preview.png)

---

## ✨ Fitur Utama

### 🔐 Akun
- Pendaftaran dan login dengan email dan kata sandi.
- Opsi **ingat saya** untuk sesi 30 hari (default 1 hari).

### 🎙️ Pencatatan
- Tiga jenis catatan: **pemasukan**, **belanja stok**, dan **utang**.
- Empat cara input: **formulir**, **teks**, **tombol nominal cepat**, atau **suara** (Web Speech API).
- Tombol nominal cepat untuk transaksi berulang.
- Parser bahasa Indonesia untuk nominal seperti `350 ribu`, `1,5 juta`, `20k`, dan `Rp1.500.000`.
- Frasa pembayaran utang otomatis **mengurangi** total utang: `bayar utang`, `melunasi` (termasuk `melunasi utang`), `menyelesaikan utang`, `menutup tagihan`, atau `menyicil utang`.

### 📊 Analitik
- Ringkasan per periode: **1 hari, 1 minggu, 1 bulan, 1 tahun**, atau **semua waktu**.
- Grafik pemasukan, belanja, utang, dan nilai bersih.
- Donut ringkasan penggunaan uang masuk.
- Rincian harian, hari untung/rugi, penjualan tertinggi, dan streak pencatatan.

### 🩺 Analisis Kesehatan Usaha

| Status | Syarat (belanja + utang terhadap pemasukan) |
| --- | --- |
| 🟢 **Sehat** | Maksimal 60% |
| 🟡 **Perlu perhatian** | Di atas 60% hingga 80% |
| 🔴 **Bahaya** | Di atas 80% |

Jika belum ada pemasukan tetapi sudah ada belanja atau utang, status langsung **Bahaya**.

### 🧰 Lainnya
- **Tutup hari** untuk menandai catatan harian selesai.
- **Reset catatan hari ini** bila salah input.
- Tampilan responsif untuk desktop dan mobile.
- Mode terang dan gelap mengikuti preferensi sistem.

---

## 🗣️ Cara Mencatat

Catatin menerima kalimat sehari-hari. Parser mengubah nominal berikut menjadi angka rupiah:

| Kamu menulis / mengucapkan | Terbaca sebagai |
| --- | --- |
| `350 ribu` | Rp350.000 |
| `1,5 juta` | Rp1.500.000 |
| `20k` | Rp20.000 |
| `Rp1.500.000` | Rp1.500.000 |

Pembayaran utang dikenali dari frasa tertentu dan dicatat sebagai **nilai negatif** pada kolom utang:

```text
bayar utang 200 ribu        → utang berkurang Rp200.000
melunasi utang 1,5 juta     → utang berkurang Rp1.500.000
menyicil utang 50k          → utang berkurang Rp50.000
```

> Server memvalidasi setiap perubahan sebelum disimpan, lalu menambahkannya ke catatan tanggal hari ini.

---

## 🧮 Cara Kerja Perhitungan

```text
Nilai bersih    = pemasukan - belanja stok - utang
Margin bersih   = (pemasukan - belanja stok - utang) / pemasukan × 100%
Rasio kewajiban = (belanja stok + utang) / pemasukan × 100%
```

### Contoh

Anggap pemasukan sehari **Rp1.000.000**:

| Belanja stok | Utang | Rasio kewajiban | Nilai bersih | Margin | Status |
| ---: | ---: | ---: | ---: | ---: | --- |
| Rp400.000 | Rp100.000 | 50% | Rp500.000 | 50% | 🟢 Sehat |
| Rp600.000 | Rp100.000 | 70% | Rp300.000 | 30% | 🟡 Perlu perhatian |
| Rp700.000 | Rp200.000 | 90% | Rp100.000 | 10% | 🔴 Bahaya |

---

## 🛠️ Teknologi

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

---

## 🗂️ Struktur Direktori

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

---

## 🗄️ Model Data

```mermaid
erDiagram
    User ||--o{ DailyRecord : memiliki
    User {
        string id
        string email
        string name
        string shopName
        string passwordHash
        datetime createdAt
    }
    DailyRecord {
        string id
        string userId
        string date "YYYY-MM-DD"
        int income
        int spending
        int debt
        boolean closed
    }
```

### DailyRecord

| Kolom | Keterangan |
| --- | --- |
| `date` | Tanggal dalam format `YYYY-MM-DD` |
| `income` | Total pemasukan harian |
| `spending` | Total belanja stok harian |
| `debt` | Perubahan bersih utang harian; pembayaran utang bernilai negatif |
| `closed` | Status hari sudah ditutup |

Satu pengguna hanya memiliki **satu catatan per tanggal** melalui constraint unik `userId + date`.

---

## 🚀 Instalasi Lokal

### Persyaratan

- Node.js 20 atau lebih baru (direkomendasikan)
- npm
- Database PostgreSQL, misalnya Neon PostgreSQL
- Browser modern
- Mikrofon dan dukungan Web Speech API, jika ingin memakai input suara

### Langkah-langkah

**1. Clone repository**

```bash
git clone https://github.com/musyaflr/Catatin.git
cd Catatin
```

**2. Instal dependency**

```bash
npm install
```

**3. Buat file `.env`**

```env
DATABASE_URL="postgresql://..."
DATABASE_URL_UNPOOLED="postgresql://..."
SESSION_SECRET="minimal-32-karakter-rahasia-sesi"
```

| Variabel | Fungsi |
| --- | --- |
| `DATABASE_URL` | Koneksi database saat aplikasi berjalan (runtime) |
| `DATABASE_URL_UNPOOLED` | Koneksi untuk Prisma CLI saat migrasi |
| `SESSION_SECRET` | Kunci penandatangan sesi, minimal 32 karakter |

**4. Jalankan migrasi database**

```bash
npx prisma migrate deploy
```

Untuk pengembangan dengan migrasi baru:

```bash
npx prisma migrate dev
```

**5. Jalankan aplikasi**

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) 🎉

---

## 📜 Perintah NPM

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

---

## 🔄 Alur Penggunaan

```mermaid
flowchart LR
    A[Landing page<br/>Mulai Gratis] --> B[Daftar / Login]
    B --> C[Cookie sesi]
    C --> D[Catat lewat teks,<br/>suara, atau tombol nominal]
    D --> E[Server action<br/>validasi + simpan]
    E --> F[Dashboard<br/>ringkasan periode]
    F --> G[Tutup hari]
```

1. Pengguna membuka landing page dan memilih **Mulai Gratis**.
2. Pengguna membuat akun atau masuk dengan email dan kata sandi.
3. Sesi disimpan di cookie selama satu hari, atau 30 hari jika **ingat saya** aktif.
4. Pengguna mencatat pemasukan, belanja stok, atau utang lewat teks, suara, atau tombol nominal.
5. Server action memvalidasi perubahan, lalu menyimpan atau menambahkan nilainya pada catatan tanggal hari ini.
6. Dashboard membaca seluruh catatan pengguna dan menghitung ringkasan sesuai periode yang dipilih.
7. Pengguna dapat menutup hari untuk menandai catatan harian selesai.

---

## 🔒 Keamanan

- Kata sandi disimpan sebagai hash **scrypt** dengan salt acak.
- Sesi memakai token bertanda **HMAC-SHA256**.
- `SESSION_SECRET` minimal 32 karakter.
- Cookie sesi bersifat `httpOnly`, `sameSite=lax`, dan `secure` pada production.
- Akses record dibatasi pada sesi pengguna yang sedang login.
- Record pengguna lain tidak dapat dihapus melalui API.
- Input numerik divalidasi sebagai bilangan bulat aman dalam batas maksimum yang ditentukan.

> ⚠️ `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, dan `SESSION_SECRET` **tidak boleh** dimasukkan ke repository atau dibagikan ke publik.

---

## ☁️ Deployment

Versi demo dapat diakses publik di [catatin-managent.vercel.app](https://catatin-managent.vercel.app/).

1. Siapkan database PostgreSQL dan jalankan migrasi (`npx prisma migrate deploy`).
2. Tambahkan `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, dan `SESSION_SECRET` pada platform hosting.
3. Jalankan `npm run build`.
4. Jalankan `npm run start`, atau deploy ke platform yang mendukung Next.js.

> 📌 Pada production, pastikan `SESSION_SECRET` **stabil**. Mengubahnya akan membuat seluruh sesi aktif tidak valid dan semua pengguna harus login ulang.

---

## 🩹 Pemecahan Masalah

| Gejala | Kemungkinan penyebab dan solusi |
| --- | --- |
| `npm test` gagal memuat file `.ts` | Jalankan dengan loader TypeScript yang didukung versi Node kamu, atau periksa dengan `npx tsc --noEmit` |
| Migrasi gagal | Pastikan `DATABASE_URL_UNPOOLED` terisi, karena Prisma CLI memakainya untuk migrasi |
| Semua pengguna tiba-tiba logout | `SESSION_SECRET` berubah. Kembalikan nilai lama atau minta pengguna login ulang |
| Aplikasi menolak `SESSION_SECRET` | Panjangnya kurang dari 32 karakter |
| Tombol suara tidak berfungsi | Periksa izin mikrofon dan dukungan Web Speech API di browser, karena dukungannya berbeda antar browser |
| Prisma Client tidak ditemukan | Jalankan `npx prisma generate` |

---

## 🚧 Batasan dan Rencana Pengembangan

### Batasan saat ini

- Aplikasi belum mencatat transaksi **per item/menu** atau **per pembeli**.
- Belum tersedia aplikasi native Android/iOS.
- Catatin **bukan** pengganti laporan akuntansi formal, laporan pajak, atau sistem kasir (point of sale).

### Rencana pengembangan lanjutan

Belum termasuk dalam lingkup saat ini:

- [ ] Uji coba lapangan
- [ ] Pencatatan per item/menu dan per kategori
- [ ] Ekspor laporan (PDF/spreadsheet)
- [ ] Dukungan akun bersama
- [ ] Dukungan offline dan pengalaman aplikasi progresif (PWA) pada ponsel

---

## 👥 Tim Pengembang

Dikembangkan oleh tim **WhenYahOPUS** dari **SMK Telkom Malang, Kota Malang** (2026).

| Nama | NIS | Peran |
| --- | --- | --- |
| Muhammad Razan | 542251352 | Ketua |
| Rama Fawwaz Bagaskara | 542251423 | Anggota 1 |
| Muhammad Fauzan Ramadhan | 542251307 | Anggota 2 |
| Fadhil Ahmad Alrisqy | 542251165 | Anggota 3 |
| Satrya Khanza Al-Faruq Kurniawan | 542251447 | Anggota 4 |

---

<div align="center">

Dibuat untuk membantu usaha kecil **tumbuh lebih sehat** 🌱

</div>
