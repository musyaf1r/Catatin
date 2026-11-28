import {
  ArrowRight,
  ChartLine,
  ChartNoAxesCombined,
  ChartPie,
  CircleCheck,
  ClipboardCheck,
  HeartPulse,
  Mic,
  ShieldCheck,
  Zap,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import QuickDemo from "./quick-demo";

const nav = [
  ["#demo-catat", "Coba Catat"],
  ["#tampilan", "Tampilan"],
  ["#cara-kerja", "Cara Kerja"],
  ["#gratis", "Gratis"],
];

const trust: [LucideIcon, string, string][] = [
  [ShieldCheck, "text-app-accent", "Aman & tersimpan rapi"],
  [Mic, "text-app-accent", "Input teks atau suara"],
  [Zap, "text-app-warning", "Hitung laba otomatis"],
];

const showcase: [LucideIcon, string, string, string][] = [
  [ChartLine, "text-app-accent", "Analitik Penjualan", "Bandingkan uang masuk dan belanja stok harian untuk melihat pola hari paling ramai."],
  [ChartPie, "text-app-warning", "Kesehatan Usaha", "Tahu persis berapa rupiah laba bersih dari setiap Rp100 uang masuk beserta batas aman belanja."],
  [ClipboardCheck, "text-app-accent", "Tutup Hari Sekali Klik", "Rekap penjualan hari ini tersimpan ke Rincian Harian agar kas besok dimulai dari nol."],
];

const steps: [LucideIcon, string, string, string, string][] = [
  [Mic, "text-app-accent", "Ngomong atau ketik santai", "Talk-to-text super cepat", "Saat tangan sibuk di kasir atau dapur, tinggal bicara. Catatin mengubah suaramu jadi catatan masuk dan belanja dalam sekejap."],
  [HeartPulse, "text-app-warning", "Cek kesehatan mingguan", "Deteksi belanja berlebih", "Lihat persentase belanja stok terhadap omzet. Peringatan muncul otomatis jika belanja mulai melewati batas sehat 60%."],
  [CircleCheck, "text-app-accent", "Tutup hari otomatis", "Arsip harian sebelum pulang", "Tekan “Tutup hari ini” saat warung tutup. Semua rincian harian tersimpan rapi dan siap dilihat kapan saja."],
];

const perks = [
  "Catat transaksi teks & suara tanpa batas",
  "Grafik analitik penjualan harian",
  "Skor kesehatan usaha otomatis",
  "Tutup hari & arsip rincian harian",
];

const section = "mx-auto w-full max-w-[1200px] px-6 py-16";
const divided = `${section} border-t border-app-line`;
const primary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-app-accent px-6 py-3 text-sm font-semibold text-app-accent-foreground transition-opacity hover:opacity-90";
const secondary =
  "inline-flex items-center justify-center rounded-xl border border-app-line bg-app-strong px-6 py-3 text-sm font-semibold text-app-text transition-colors hover:bg-app-surface";
const card = "rounded-2xl border border-app-line bg-app-surface";
const iconTile = "grid size-11 place-items-center rounded-xl border border-app-line bg-app-strong";

function Brand({ className = "" }: { className?: string }) {
  return (
    <span className={`font-bold ${className}`}>
      Cata<span className="text-app-accent">tin</span>
    </span>
  );
}

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-app-bg text-app-text">
      <header className="sticky top-0 z-30 border-b border-app-line bg-app-bg">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-6 py-4">
          <Link className="flex items-center gap-2" href="/">
            <Image className="size-9 object-contain" src="/logol.png" alt="" width={36} height={36} />
            <Brand className="text-xl" />
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Navigasi utama">
            {nav.map(([href, label]) => (
              <a className="text-sm font-semibold text-app-muted transition-colors hover:text-app-accent" href={href} key={href}>
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link className={`${secondary} hidden sm:inline-flex`} href="/login">Masuk</Link>
            <Link className={primary} href="/login">Mulai Gratis</Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className={section}>
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="flex flex-col items-start gap-6 lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-app-line bg-app-strong px-4 py-1.5 text-xs font-medium text-app-accent">
                <ChartNoAxesCombined size={16} />
                Kelola Keuangan Usahamu
              </span>
              <h1 className="text-balance text-[32px] leading-[38px] font-extrabold tracking-tight md:text-[52px] md:leading-[60px]">
                Usaha yang baik dimulai dari <span className="text-app-accent">dicatat.</span>
              </h1>
              <p className="max-w-prose text-pretty text-lg leading-7 text-app-muted">
                Tinggal ngomong atau ketik biasa—Catatin langsung mencatat penjualan, belanja stok, dan laba bersih harianmu dalam hitungan detik tanpa ribet.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link className={primary} href="/login">
                  Mulai Catat Gratis <ArrowRight size={16} />
                </Link>
                <a className={secondary} href="#tampilan">Lihat Tampilan</a>
              </div>
              <ul className="grid w-full grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
                {trust.map(([Icon, color, label]) => (
                  <li className="flex items-center gap-2 text-[13px] text-app-muted" key={label}>
                    <Icon className={color} size={16} />
                    {label}
                  </li>
                ))}
              </ul>
            </div>

            <div className={`${card} flex flex-col gap-4 p-4 lg:col-span-5`}>
              <Image
                className="h-80 w-full rounded-2xl bg-app-bg object-contain"
                src="/aset-login.png"
                alt="Ilustrasi toko kecil dengan kalkulator dan koin rupiah"
                width={1785}
                height={1024}
                priority
              />
              <div className="flex items-center justify-between gap-4 rounded-xl border border-app-line bg-app-strong p-4">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-app-muted">Ringkasan Warung Mapan</span>
                  <span className="text-sm font-semibold text-app-accent tabular-nums">+Rp 428.506 bersih</span>
                </div>
                <span className="rounded-full bg-app-accent px-3 py-1 text-xs font-medium text-app-accent-foreground">Sehat</span>
              </div>
            </div>
          </div>
        </section>

        <section className={divided} id="demo-catat">
          <QuickDemo />
        </section>

        <section className={divided} id="tampilan">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className={`${card} overflow-hidden lg:col-span-8`}>
              <div className="flex items-center justify-between border-b border-app-line bg-app-strong px-4 py-2">
                <div className="flex items-center gap-1" aria-hidden="true">
                  <span className="size-2.5 rounded-full bg-app-line" />
                  <span className="size-2.5 rounded-full bg-app-line" />
                  <span className="size-2.5 rounded-full bg-app-accent" />
                </div>
                <span className="text-xs font-medium text-app-muted">app.catatin.id/dashboard</span>
                <span className="w-8" />
              </div>
              <Image
                className="h-auto w-full"
                src="/dashboard-preview.png"
                alt="Tampilan dashboard Catatin berisi ringkasan, grafik, dan kesehatan usaha"
                width={1600}
                height={828}
              />
            </div>

            <div className="flex flex-col gap-6 lg:col-span-4">
              <div className="flex flex-col gap-2">
                <h2 className="text-balance text-[28px] leading-[34px] font-extrabold tracking-tight md:text-[40px] md:leading-[48px]">
                  Semua angka penting di satu layar
                </h2>
                <p className="text-pretty text-[15px] leading-6 text-app-muted">
                  Tidak perlu buka banyak tab atau spreadsheet. Begitu login, kondisi warungmu langsung terbaca.
                </p>
              </div>
              <div className="flex flex-col gap-4">
                {showcase.map(([Icon, color, title, text]) => (
                  <div className={`${card} flex items-start gap-4 p-4`} key={title}>
                    <Icon className={`${color} shrink-0`} size={24} />
                    <div className="flex flex-col gap-1">
                      <h3 className="text-base font-semibold">{title}</h3>
                      <p className="text-[13px] leading-5 text-app-muted">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className={divided} id="cara-kerja">
          <div className="mb-8 flex max-w-prose flex-col gap-2">
            <h2 className="text-balance text-[32px] leading-10 font-bold tracking-tight">Tiga kebiasaan kecil yang bikin usaha rapi</h2>
            <p className="text-pretty text-[15px] leading-6 text-app-muted">
              Dirancang agar tetap ringan dipakai di sela-sela melayani pembeli.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {steps.map(([Icon, color, title, sub, text]) => (
              <article className={`${card} flex h-full flex-col gap-4 p-6`} key={title}>
                <span className={`${iconTile} ${color}`}>
                  <Icon size={22} />
                </span>
                <header className="flex flex-col gap-1">
                  <h3 className="text-xl font-bold">{title}</h3>
                  <p className="text-[13px] text-app-muted">{sub}</p>
                </header>
                <p className="text-pretty text-[15px] leading-6 text-app-muted">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={divided} id="gratis">
          <article className={`${card} mx-auto flex max-w-3xl flex-col gap-6 rounded-3xl p-6 md:p-8`}>
            <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-col gap-1">
                <h2 className="text-balance text-[32px] leading-10 font-bold tracking-tight">Gratis 100% untuk usahamu</h2>
                <p className="text-pretty text-[15px] leading-6 text-app-muted">
                  Semua fitur Catatin bisa dipakai penuh tanpa biaya langganan, tanpa batas transaksi.
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-app-line bg-app-strong px-4 py-1.5 text-xs font-medium text-app-accent">
                Gratis Selamanya
              </span>
            </header>
            <ul className="grid grid-cols-1 gap-4 border-t border-app-line pt-4 sm:grid-cols-2">
              {perks.map((perk) => (
                <li className="flex items-center gap-2 text-[15px] text-app-muted" key={perk}>
                  <CircleCheck className="shrink-0 text-app-accent" size={18} />
                  {perk}
                </li>
              ))}
            </ul>
            <Link className={`${primary} w-full sm:w-fit`} href="/login">Mulai Pakai Catatin Gratis</Link>
          </article>
        </section>

        <section className={`${section} pt-0`}>
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-app-line bg-app-strong p-6 md:flex-row md:items-center md:p-8">
            <div className="flex max-w-prose flex-col gap-1">
              <h2 className="text-balance text-2xl font-bold leading-8 tracking-tight">Siap merapikan catatan usahamu hari ini?</h2>
              <p className="text-pretty text-[15px] leading-6 text-app-muted">
                Buat akun dalam 30 detik dan langsung catat transaksi pertamamu.
              </p>
            </div>
            <Link className={`${primary} shrink-0`} href="/login">
              Masuk ke Catatin <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-app-line bg-app-strong">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-6 py-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Brand className="text-base" />
            <span className="text-[13px] text-app-muted">· Aman, Mudah, dan Terpercaya</span>
          </div>
          <div className="flex items-center gap-6 text-[13px] text-app-muted">
            {nav.filter(([href]) => href !== "#cara-kerja").map(([href, label]) => (
              <a className="hover:text-app-accent" href={href} key={href}>{label}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}