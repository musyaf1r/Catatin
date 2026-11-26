"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "./components/icon";

type DailyRecord = {
  income: number;
  spending: number;
  closed: boolean;
};

type SpeechResultEvent = Event & {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

type SpeechRecognitionInstance = {
  lang: string;
  start: () => void;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

const STORAGE_KEY = "catatain-daily-record";
const EMPTY_RECORD: DailyRecord = { income: 0, spending: 0, closed: false };

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function parseAmount(text: string) {
  const match = text.toLowerCase().match(/(\d+(?:[.,]\d+)?)\s*(juta|jt|ribu|rb|k)?/i);
  if (!match) return null;

  const number = Number(match[1].replace(",", "."));
  const unit = match[2]?.toLowerCase();
  const multiplier = unit === "juta" || unit === "jt" ? 1_000_000 : unit ? 1_000 : 1;
  const amount = Math.round(number * multiplier);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

function getDailyHealth(income: number, spending: number) {
  const ratio = income > 0 ? (spending / income) * 100 : spending > 0 ? Number.POSITIVE_INFINITY : 0;
  if (income === 0 && spending > 0) return { label: "Bahaya", tone: "danger", ratio };
  if (income === 0) return { label: "Belum ada data", tone: "neutral", ratio };
  if (ratio <= 60) return { label: "Sehat", tone: "healthy", ratio };
  if (ratio <= 80) return { label: "Perlu perhatian", tone: "attention", ratio };
  return { label: "Bahaya", tone: "danger", ratio };
}

export default function Home() {
  const [record, setRecord] = useState<DailyRecord>(EMPTY_RECORD);
  const [ready, setReady] = useState(false);
  const [todayKey, setTodayKey] = useState("");
  const [dateLabel, setDateLabel] = useState("");
  const [entry, setEntry] = useState("");
  const [notice, setNotice] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [amountType, setAmountType] = useState<"income" | "spending" | null>(null);
  const [amountInput, setAmountInput] = useState("");
  const [isClosing, setIsClosing] = useState(false);

  const health = getDailyHealth(record.income, record.spending);
  const remaining = record.income - record.spending;

  useEffect(() => {
    const now = new Date();
    const currentDay = now.toLocaleDateString("sv-SE");
    // Initialize browser-only date and storage state after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTodayKey(currentDay);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDateLabel(new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(now));
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { date?: string; record?: DailyRecord };
        if (parsed.date === currentDay && parsed.record) {
          setRecord(parsed.record);
        }
      }
    } catch {
      setNotice("Catatan tersimpan tidak dapat dibaca.");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: todayKey, record }));
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNotice("Catatan tidak dapat disimpan di browser ini.");
    }
  }, [record, ready, todayKey]);

  function addEntry(type: "income" | "spending", amount: number) {
    setRecord((current) => ({ ...current, [type]: current[type] + amount }));
    setNotice(`${type === "income" ? "Pemasukan" : "Belanja stok"} ${formatRupiah(amount)} berhasil dicatat.`);
  }

  function submitNaturalEntry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const matches = Array.from(entry.matchAll(/\d+(?:[.,]\d+)?\s*(?:juta|jt|ribu|rb|k)?/gi));
    if (matches.length === 0) {
      setNotice("Nominal belum terbaca. Coba tulis, misalnya “350 ribu”.");
      return;
    }

    const normalized = entry.toLowerCase();
    const isSpending = /(belanja|beli|kulak|pengeluaran|stok|modal)/.test(normalized);
    const isIncome = /(dapat|dapet|pemasukan|masuk|jualan|terjual|omzet)/.test(normalized);
    if (isSpending === isIncome && matches.length === 1) {
      setNotice("Sebutkan “pemasukan” atau “belanja” supaya catatannya tepat.");
      return;
    }

    let previousEnd = 0;
    const totals = { income: 0, spending: 0 };
    for (const match of matches) {
      const amount = parseAmount(match[0]);
      if (!amount || match.index === undefined) continue;

      const context = entry.slice(previousEnd, match.index + match[0].length).toLowerCase();
      const contextIsSpending = /(belanja|beli|kulak|pengeluaran|stok|modal)/.test(context);
      const contextIsIncome = /(dapat|dapet|pemasukan|masuk|jualan|terjual|omzet)/.test(context);
      const type = contextIsSpending !== contextIsIncome
        ? contextIsSpending ? "spending" : "income"
        : isSpending !== isIncome
          ? isSpending ? "spending" : "income"
          : null;

      if (!type) {
        setNotice("Sebutkan “pemasukan” atau “belanja” di dekat nominal supaya catatannya tepat.");
        return;
      }
      totals[type] += amount;
      previousEnd = match.index + match[0].length;
    }

    if (totals.income === 0 && totals.spending === 0) {
      setNotice("Nominal belum terbaca. Coba tulis, misalnya “350 ribu”.");
      return;
    }
    setRecord((current) => ({
      ...current,
      income: current.income + totals.income,
      spending: current.spending + totals.spending,
    }));
    setNotice(`Berhasil mencatat pemasukan ${formatRupiah(totals.income)} dan belanja stok ${formatRupiah(totals.spending)}.`);
    setEntry("");
  }

  function startVoiceEntry() {
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Recognition) {
      setNotice("Browser ini belum mendukung input suara. Kamu tetap bisa mengetik catatan.");
      return;
    }
    const recognition = new Recognition();
    recognition.lang = "id-ID";
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) {
        setEntry(transcript);
        setNotice("Suara berhasil dikenali. Periksa catatan, lalu tekan Catat.");
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
      setNotice("Suara belum tertangkap. Coba lagi atau ketik catatanmu.");
    };
    recognition.onend = () => setIsListening(false);
    setIsListening(true);
    recognition.start();
  }

  function submitAmount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = parseAmount(amountInput);
    if (!amount || !amountType) {
      setNotice("Masukkan nominal lebih dari nol.");
      return;
    }
    addEntry(amountType, amount);
    setAmountInput("");
    setAmountType(null);
  }

  function closeDay() {
    setRecord((current) => ({ ...current, closed: true }));
    setIsClosing(false);
    setNotice("Hari ini sudah ditutup. Istirahat dulu, besok lanjut lagi.");
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="Catatain, beranda">
          <span className="brand-mark"><span /></span>
          <span>catatain<span className="brand-period">.</span></span>
        </Link>

        <div className="sidebar-label">MENU</div>
        <nav className="side-nav" aria-label="Navigasi utama">
          <a className="nav-item active" href="#hari-ini"><Icon name="home" size={19} />Hari ini</a>
          <a className="nav-item" href="#ringkasan"><Icon name="calendar" size={19} />Ringkasan</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><Icon name="leaf" size={19} /></div>
            <p>Pelan-pelan saja.<br />Yang penting tercatat.</p>
            <span>— Catatain</span>
          </div>
          <Link className="profile-link" href="/login">
            <span className="avatar">S</span>
            <span className="profile-copy"><strong>Sari</strong><small>Warung Sari</small></span>
            <Icon name="logout" size={17} />
          </Link>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark"><span /></span>catatain<span className="brand-period">.</span></div>
          <div className="breadcrumb"><span>Warung Sari</span><span className="crumb-dot">/</span><strong>Hari ini</strong></div>
          <Link href="/login" className="top-user"><span className="avatar">S</span><span>Sari</span></Link>
        </header>

        <div className="dashboard" id="hari-ini">
          <div className="welcome-row">
            <div>
              <div className="date-line"><span className="date-dot" />{dateLabel}</div>
              <h1>Hari ini berjalan <em>bagaimana?</em></h1>
              <p className="welcome-subtitle">Catat dua angka penting. Selebihnya, biar kami bantu merapikan.</p>
            </div>
            <div className="streak-chip"><span>✦</span> Hari ke-<strong>12</strong> kamu mencatat</div>
          </div>

          <section className="quick-entry-card" aria-label="Catat dengan bahasa sehari-hari">
            <div className="quick-entry-heading">
              <span className="quick-entry-icon"><Icon name="sparkle" size={19} /></span>
              <div><strong>Ceritakan saja, nanti kami catat</strong><span>Bahasa sehari-hari juga boleh.</span></div>
            </div>
            <form className="natural-form" onSubmit={submitNaturalEntry}>
              <input
                aria-label="Catatan pemasukan atau belanja"
                value={entry}
                onChange={(event) => setEntry(event.target.value)}
                placeholder="Contoh: tadi dapet 350 ribu, belanja telur 80 ribu"
              />
              <button className={`voice-button${isListening ? " listening" : ""}`} type="button" onClick={startVoiceEntry} aria-label="Catat dengan suara">
                <Icon name="mic" size={18} /><span>{isListening ? "Mendengarkan..." : "Suara"}</span>
              </button>
              <button className="submit-entry" type="submit">Catat <Icon name="arrow" size={16} /></button>
            </form>
            <div className="entry-hint"><span className="hint-sparkle">✳</span> Coba: <button onClick={() => setEntry("tadi dapet 350 ribu")}>“tadi dapet 350 ribu”</button><span className="hint-separator">·</span><button onClick={() => setEntry("belanja telur 80 ribu")}>“belanja telur 80 ribu”</button></div>
            {notice && <p className="notice" role="status">{notice}</p>}
          </section>

          <div className="section-title-row" id="ringkasan">
            <div><span className="section-eyebrow">RINGKASAN HARI INI</span><h2>Dua angka, gambaran utuh.</h2></div>
            <button className="text-button" onClick={() => { setRecord(EMPTY_RECORD); setNotice("Catatan hari ini direset."); }}>Reset hari ini</button>
          </div>

          <section className="summary-grid" aria-label="Ringkasan keuangan hari ini">
            <article className="money-card income-card">
              <div className="money-card-top"><span className="money-icon income-icon"><Icon name="wallet" size={19} /></span><span className="card-kicker">UANG MASUK</span></div>
              <div className="money-value">{formatRupiah(record.income)}</div>
              <div className="money-card-bottom"><span>Dari penjualan hari ini</span><button onClick={() => { setAmountType("income"); setAmountInput(""); }} aria-label="Tambah pemasukan"><Icon name="plus" size={18} /></button></div>
            </article>
            <article className="money-card spending-card">
              <div className="money-card-top"><span className="money-icon spending-icon"><Icon name="bag" size={19} /></span><span className="card-kicker">BELANJA STOK</span></div>
              <div className="money-value">{formatRupiah(record.spending)}</div>
              <div className="money-card-bottom"><span>Modal yang diputar hari ini</span><button onClick={() => { setAmountType("spending"); setAmountInput(""); }} aria-label="Tambah belanja stok"><Icon name="plus" size={18} /></button></div>
            </article>
          </section>

          <section className="health-card">
            <div className="health-copy">
              <div className="health-eyebrow"><Icon name="leaf" size={16} /> KESEHATAN USAHA HARI INI</div>
              <h2>{health.label === "Sehat" ? "Usahamu lagi sehat." : health.label === "Belum ada data" ? "Mulai catat hari ini." : health.label === "Bahaya" ? "Perlu jeda sejenak." : "Jaga pengeluaran, ya."}</h2>
              <p>{health.label === "Belum ada data" ? "Catat pemasukan dan belanja stok untuk melihat gambaran hari ini." : health.label === "Bahaya" && record.income === 0 ? "Belanja stok sudah tercatat, tetapi belum ada pemasukan. Catat pemasukan agar rasio harianmu akurat." : `Belanja stokmu ${Math.round(health.ratio)}% dari pemasukan. ${health.label === "Sehat" ? "Masih ada ruang yang baik untuk usahamu." : "Terus pantau agar usaha tetap punya ruang bernapas."}`}</p>
              <div className={`health-pill ${health.tone}`}><span />{health.label}</div>
            </div>
            <div className={`ratio-ring ${health.tone}`} style={{ "--ratio": `${Math.min(health.ratio, 100)}%` } as React.CSSProperties}>
              <div className="ratio-inner"><strong>{Number.isFinite(health.ratio) ? Math.round(health.ratio) : "∞"}{Number.isFinite(health.ratio) && <small>%</small>}</strong><span>belanja /<br />pemasukan</span></div>
            </div>
            <div className="health-divider" />
            <div className="net-summary"><span>Selisih setelah belanja</span><strong>{formatRupiah(remaining)}</strong><small>Belum termasuk kebutuhan lainnya</small></div>
          </section>

          <section className={`closing-card${record.closed ? " is-closed" : ""}`}>
            <div className="closing-art"><div className="sun-disc" /><span className="closing-star star-one">✦</span><span className="closing-star star-two">✳</span><div className="closing-hill hill-back" /><div className="closing-hill hill-front" /></div>
            <div className="closing-content">
              <div className="closing-eyebrow">{record.closed ? "SELESAI UNTUK HARI INI" : "SEBELUM ISTIRAHAT"}</div>
              <h2>{record.closed ? "Hari ini sudah kamu tutup." : "Yuk, tutup hari ini."}</h2>
              <p>{record.closed ? "Terima kasih sudah menyempatkan diri mencatat. Sampai besok!" : "Luangkan satu menit untuk melihat lagi perjalanan usahamu hari ini."}</p>
              {record.closed ? <div className="closed-badge"><Icon name="check" size={16} /> Hari ini tercatat lengkap</div> : <button className="close-day-button" onClick={() => setIsClosing(true)}>Tutup hari ini <Icon name="arrow" size={17} /></button>}
            </div>
            <div className="closing-totals"><span>RANGKUMAN HARI INI</span><div><small>Masuk</small><strong>{formatRupiah(record.income)}</strong></div><div><small>Belanja stok</small><strong>{formatRupiah(record.spending)}</strong></div></div>
          </section>
          <footer className="page-footer"><span>Usaha kecil, langkah besar.</span><span>Dibuat dengan <b>♥</b> untuk yang terus berusaha.</span></footer>
        </div>
      </section>

      {amountType && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setAmountType(null); }}>
          <section className="dialog-card amount-dialog" role="dialog" aria-modal="true" aria-labelledby="amount-title">
            <button className="dialog-close" onClick={() => setAmountType(null)} aria-label="Tutup"><Icon name="close" /></button>
            <span className={`dialog-icon ${amountType === "income" ? "income-icon" : "spending-icon"}`}><Icon name={amountType === "income" ? "wallet" : "bag"} size={21} /></span>
            <span className="section-eyebrow">CATAT ANGKA HARI INI</span>
            <h2 id="amount-title">Tambah {amountType === "income" ? "pemasukan" : "belanja stok"}</h2>
            <p>Masukkan total nominal yang ingin kamu catat.</p>
            <form onSubmit={submitAmount}>
              <label htmlFor="amount-input">Nominal (Rp)</label>
              <input id="amount-input" inputMode="decimal" autoFocus value={amountInput} onChange={(event) => setAmountInput(event.target.value)} placeholder="Contoh: 350 ribu" />
              <button className="dialog-primary" type="submit">Simpan catatan <Icon name="arrow" size={17} /></button>
            </form>
          </section>
        </div>
      )}

      {isClosing && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsClosing(false); }}>
          <section className="dialog-card close-dialog" role="dialog" aria-modal="true" aria-labelledby="close-title">
            <button className="dialog-close" onClick={() => setIsClosing(false)} aria-label="Tutup"><Icon name="close" /></button>
            <span className="dialog-icon closing-dialog-icon"><Icon name="sparkle" size={22} /></span>
            <span className="section-eyebrow">RITUAL KECIL SEBELUM PULANG</span>
            <h2 id="close-title">Berhenti sebentar.</h2>
            <p>Hari ini kamu sudah mencatat perjalanan usahamu. Tarik napas, lihat usahamu sudah sampai di sini.</p>
            <div className="dialog-summary"><span>Masuk <strong>{formatRupiah(record.income)}</strong></span><span>Belanja stok <strong>{formatRupiah(record.spending)}</strong></span><span>Kondisi hari ini <strong className={`health-text ${health.tone}`}>{health.label}</strong></span></div>
            <button className="dialog-primary" onClick={closeDay}>Tutup hari dengan tenang <Icon name="check" size={17} /></button>
            <button className="dialog-secondary" onClick={() => setIsClosing(false)}>Kembali ke catatan</button>
          </section>
        </div>
      )}
    </main>
  );
}
