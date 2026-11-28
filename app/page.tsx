import Image from "next/image";
import Link from "next/link";

const features = [
  ["Catat pakai kalimat", "Ketik atau ucapkan “dapet 350 ribu, belanja telur 80 ribu”."],
  ["Lihat perkembangan", "Ringkasan hari ini, grafik 7 hari, dan riwayat harian."],
  ["Pantau kesehatan usaha", "Tahu apakah belanja stok masih aman dibanding pemasukan."],
];

export default function LandingPage() {
  return (
    <main className="mx-auto max-w-[1000px] px-5 py-6">
      <header className="sticky top-0 z-20 flex items-center justify-between bg-app-bg py-3">
        <span className="flex items-center gap-2.5 text-xl font-bold text-app-text">
          <Image className="size-9 object-contain" src="/logol.png" alt="" width={36} height={36} />
          <span className="inline-flex text-xl font-bold"><span>cata</span><span className="text-app-accent">tin</span></span>
        </span>
        <Link className="rounded-lg bg-app-accent px-5 py-2.5 font-bold text-app-accent-foreground" href="/login">Masuk</Link>
      </header>
      <section className="mt-6 grid justify-items-center gap-[18px] rounded-3xl bg-app-accent px-6 py-[72px] text-center text-app-accent-foreground">
        <h1 className="max-w-[620px] text-[clamp(30px,6vw,48px)] leading-[1.2] font-bold">Usaha yang baik dimulai dari dicatat.</h1>
        <p className="max-w-[480px] leading-[1.7]">Catatin membantu usaha kecil mencatat uang masuk dan belanja stok setiap hari, tanpa laporan rumit.</p>
        <Link className="rounded-lg bg-app-strong px-5 py-2.5 font-bold text-app-text" href="/login">Mulai mencatat</Link>
      </section>
      <section className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4" aria-label="Fitur Catatin">
        {features.map(([title, text]) => (
          <article className="grid content-start gap-2 rounded-xl bg-app-surface p-[22px]" key={title}>
            <h2 className="text-base font-bold">{title}</h2>
            <p className="leading-[1.6] text-app-muted">{text}</p>
          </article>
        ))}
      </section>
      <footer className="mt-8 text-center text-xs text-app-muted">Pelan-pelan saja. Yang penting tercatat.</footer>
    </main>
  );
}