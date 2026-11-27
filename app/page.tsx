import Image from "next/image";
import Link from "next/link";

const features = [
  ["Catat pakai kalimat", "Ketik atau ucapkan “dapet 350 ribu, belanja telur 80 ribu”."],
  ["Lihat perkembangan", "Ringkasan hari ini, grafik 7 hari, dan riwayat harian."],
  ["Pantau kesehatan usaha", "Tahu apakah belanja stok masih aman dibanding pemasukan."],
];

export default function LandingPage() {
  return (
    <main className="landing">
      <header>
        <span className="brand">
          <Image className="brand-icon" src="/icon.png" alt="" width={36} height={36} />
          <span className="brand-name"><span>cata</span><span>tin</span></span>
        </span>
        <Link className="landing-link" href="/login">Masuk</Link>
      </header>
      <section className="landing-hero">
        <h1>Usaha yang baik dimulai dari dicatat.</h1>
        <p>Catatin membantu usaha kecil mencatat uang masuk dan belanja stok setiap hari, tanpa laporan rumit.</p>
        <Link className="landing-cta" href="/login">Mulai mencatat</Link>
      </section>
      <section className="landing-features" aria-label="Fitur Catatin">
        {features.map(([title, text]) => (
          <article key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </article>
        ))}
      </section>
      <footer>Pelan-pelan saja. Yang penting tercatat.</footer>
    </main>
  );
}