"use client";

import { ArrowDown, ArrowUp, CalendarDays, Check, House, Leaf, Lock, LogOut, Menu, Mic, Percent, PiggyBank, Plus, ShoppingBag, Table, Wallet, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  type Change, dateKey, EMPTY_RECORD, formatRupiah, getDailyHealth, getMargin, getPeriod,
  getStreak, LOCKED_NOTICE, parseAmount, parseEntry, type PeriodId, PERIODS, type Records,
} from "@/lib/record";
import { logout, saveRecord } from "./actions";
import Chart from "./chart";
import Donut from "./donut";

type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  abort: () => void;
  onresult: ((event: {
    resultIndex: number;
    results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
  }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  }
}

type AmountType = "income" | "spending" | "debt";
type Props = { user: { name: string; shopName: string }; initialRecords: Records };

function formatDate(key: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("id-ID", options).format(new Date(`${key}T12:00:00`));
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} className="w-[min(380px,calc(100vw-32px))] border-0 rounded-2xl bg-app-surface p-6 text-app-text shadow-[0_24px_60px_var(--app-shadow)] backdrop:bg-app-backdrop" onClose={onClose} aria-label={title}>
      <button type="button" className="absolute top-3.5 right-3.5" onClick={onClose} aria-label="Tutup"><X size={18} /></button>
      <h2 className="mb-3.5 pr-[30px] text-[19px] font-bold">{title}</h2>
      {children}
    </dialog>
  );
}

const percentText = (value: number | null) => (value === null ? "–" : `${Math.round(value)}%`);

function StatCard({ icon, label, value, now, before, upIsGood = true, note, active, onAdd }: {
  icon: ReactNode; label: string; value: string; now: number | null; before: number | null;
  upIsGood?: boolean; note: string; active?: boolean; onAdd?: () => void;
}) {
  const change = now !== null && before ? ((now - before) / Math.abs(before)) * 100 : null;
  const up = (change ?? 0) >= 0;
  return (
    <article className={`relative grid gap-3.5 rounded-xl p-[18px] ${active ? "bg-app-accent text-app-accent-foreground shadow-[0_14px_28px_var(--app-accent-shadow)]" : "bg-app-surface"}`}>
      <div className={`flex items-center gap-[9px] text-[13px] [&_svg]:text-app-accent ${active ? "[&_svg]:!text-app-accent-foreground" : ""}`}>{icon}<span>{label}</span></div>
      {onAdd && <button type="button" className={`absolute top-3 right-3 grid size-7 place-items-center rounded-lg ${active ? "bg-app-strong-soft text-app-accent-foreground" : "bg-app-bg text-app-accent"}`} onClick={onAdd} aria-label={`Tambah ${label.toLowerCase()} hari ini`}><Plus size={16} /></button>}
      <div className="flex flex-wrap items-baseline gap-1.5 [&_strong]:text-[17px] [&_strong]:[overflow-wrap:anywhere] [&_span]:inline-flex [&_span]:items-center [&_span]:gap-0.5 [&_span]:text-[11px]">
        <strong>{value}</strong>
        {change !== null && (
          <span className={`${up === upIsGood ? "text-app-accent" : "text-app-warning"} ${active ? "!text-app-accent-foreground" : ""}`}>
            {up ? "+" : ""}{Math.round(change)}% {up ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
          </span>
        )}
      </div>
      <small className={`text-[11px] ${active ? "text-app-accent-foreground" : "text-app-muted"}`}>{note}</small>
    </article>
  );
}

export default function Dashboard({ user, initialRecords }: Props) {
  const [records, setRecords] = useState<Records>(initialRecords);
  const [today, setToday] = useState(""); // diisi di browser agar mengikuti zona waktu pengguna
  const [period, setPeriod] = useState<PeriodId>("week");
  const [entry, setEntry] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [listening, setListening] = useState(false);
  const [amountType, setAmountType] = useState<AmountType | null>(null);
  const [amountInput, setAmountInput] = useState("");
  const [closing, setClosing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(dateKey());
  }, []);

  if (!today) return <main className="grid min-h-screen place-items-center text-app-muted">Memuat catatan…</main>;

  const record = records[today] ?? EMPTY_RECORD;
  const locked = record.closed; // hari ditutup: semua input dikunci sampai dibuka kembali
  const { rows, points, monthly, total, previous } = getPeriod(records, today, period);
  const periodLabel = PERIODS.find((p) => p.id === period)!.label;
  const health = getDailyHealth(total.income, total.spending, total.debt);
  const todayHealth = getDailyHealth(record.income, record.spending, record.debt);
  const net = total.income - total.spending - total.debt;
  const margin = getMargin(total);
  const best = rows.reduce<(typeof rows)[number] | null>((top, row) => (row.income > (top?.income ?? 0) ? row : top), null);
  const incomeDays = rows.filter((row) => row.income > 0).length;
  const profitDays = rows.filter((row) => row.income > row.spending + row.debt).length;
  const lossDays = rows.filter((row) => row.income < row.spending + row.debt).length;
  const compare = (value: number | null | undefined) =>
    value == null ? "Seluruh catatan" : `Periode sebelumnya ${formatRupiah(value)}`;

  async function save(change: Change, message: string) {
    const key = dateKey();
    setSaving(true);
    try {
      const saved = await saveRecord(key, change);
      if (!saved) {
        setNotice("Gagal menyimpan. Muat ulang halaman dan masuk lagi.");
        return false;
      }
      setToday(key);
      setRecords((current) => ({ ...current, [key]: saved }));
      if (change.type === "add" && saved.closed) {
        setNotice(LOCKED_NOTICE); // server menolak karena hari sudah ditutup (mis. dari tab lain)
        return false;
      }
      setNotice(message);
      return true;
    } catch {
      setNotice("Catatan belum tersimpan. Periksa koneksi lalu coba lagi.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function submitEntry(event: React.FormEvent) {
    event.preventDefault();
    stopVoice();
    if (locked) return setNotice(LOCKED_NOTICE);
    const parsed = parseEntry(entry);
    if ("error" in parsed) return setNotice(parsed.error);
    const debtMessage = parsed.debt < 0
      ? `pembayaran utang ${formatRupiah(Math.abs(parsed.debt))}; total utang berkurang`
      : `utang ${formatRupiah(parsed.debt)}`;
    const message = `Berhasil mencatat pemasukan ${formatRupiah(parsed.income)}, belanja stok ${formatRupiah(parsed.spending)}, dan ${debtMessage}.`;
    if (await save({ type: "add", ...parsed }, message)) setEntry("");
  }

  async function submitAmount(event: React.FormEvent) {
    event.preventDefault();
    if (locked) return setNotice(LOCKED_NOTICE);
    const amount = parseAmount(amountInput);
    if (!amount || !amountType) return setNotice("Masukkan nominal lebih dari nol.");
    const change: Change = { type: "add", income: 0, spending: 0, debt: 0, [amountType]: amount };
    const label = amountType === "income" ? "Pemasukan" : amountType === "spending" ? "Belanja stok" : "Utang";
    if (await save(change, `${label} ${formatRupiah(amount)} berhasil dicatat.`)) setAmountType(null);
  }

  function stopVoice() {
    const active = recognitionRef.current;
    if (!active) return;
    recognitionRef.current = null;
    active.onresult = active.onerror = active.onend = null;
    active.abort();
    setListening(false);
  }

  function startVoice() {
    // Mic seperti saklar: klik sekali = nyala, klik lagi = mati.
    if (recognitionRef.current) {
      stopVoice();
      return setNotice("Rekaman dihentikan.");
    }
    if (locked) return setNotice(LOCKED_NOTICE);
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Recognition) return setNotice("Browser ini belum mendukung input suara. Kamu tetap bisa mengetik catatan.");
    const recognition = new Recognition();
    let base = ""; // teks final dari sesi browser sebelumnya
    let finalSessionText = "";
    let interimSessionText = "";
    recognition.lang = "id-ID";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      const finals: string[] = [];
      const interims: string[] = [];
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0].transcript.trim();
        if (!transcript) continue;
        (result.isFinal ? finals : interims).push(transcript);
      }
      if (finals.length) finalSessionText = `${finalSessionText} ${finals.join(" ")}`.trim();
      interimSessionText = interims.join(" ").trim();
      const transcript = [finalSessionText, interimSessionText].filter(Boolean).join(" ").trim();
      if (!transcript) return;
      const fullText = `${base} ${transcript}`.trim();
      setEntry(fullText);
      setNotice("Mendengarkan… tekan mic lagi untuk berhenti.");
    };
    recognition.onerror = (event) => {
      if (event.error === "no-speech") return; // hening saja, tetap menyala
      stopVoice();
      setNotice(`Suara gagal (${event.error}). Coba lagi atau ketik catatanmu.`);
    };
    recognition.onend = () => {
      // Browser mematikan sendiri saat hening; sambung lagi sampai mic ditekan.
      base = [base, finalSessionText, interimSessionText].filter(Boolean).join(" ").trim();
      finalSessionText = "";
      interimSessionText = "";
      try {
        recognition.start();
      } catch {
        stopVoice();
        setNotice("Rekaman terhenti. Tekan mic untuk mulai lagi.");
      }
    };
    try {
      recognition.start();
    } catch {
      return setNotice("Mikrofon belum siap. Tunggu sebentar, lalu coba lagi.");
    }
    recognitionRef.current = recognition;
    setNotice("Silakan bicara… tekan mic lagi untuk berhenti.");
    setListening(true);
  }

  function openAmount(type: AmountType) {
    setAmountInput("");
    setNotice("");
    setAmountType(type);
  }

  return (
    <main className="flex min-h-screen bg-app-strong max-[760px]:flex-col">
      <aside className={`sticky top-0 flex h-screen basis-[232px] shrink-0 flex-col overflow-y-auto bg-app-strong pt-8 pr-5 pb-6 text-app-text max-[760px]:z-20 max-[760px]:h-auto max-[760px]:basis-auto max-[760px]:flex-row max-[760px]:flex-wrap max-[760px]:items-center max-[760px]:p-[10px_16px] max-[760px]:flex-[0_0_auto]`}>
        <Link className="flex items-center gap-2.5 px-7 text-xl font-bold max-[760px]:p-0" href="/">
          <Image className="size-9 rounded-lg object-cover" src="/logol.png" alt="" width={36} height={36} />
          <span className="inline-flex"><span>cata</span><span className="text-app-accent">tin</span></span>
        </Link>
        <button className="hidden max-[760px]:ml-auto max-[760px]:grid max-[760px]:size-10 max-[760px]:place-items-center max-[760px]:rounded-[9px] max-[760px]:border max-[760px]:border-app-line max-[760px]:text-app-text" type="button" aria-label={menuOpen ? "Tutup menu" : "Buka menu"} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`mt-12 grid gap-1.5 max-[760px]:order-3 max-[760px]:mt-2.5 max-[760px]:w-full ${menuOpen ? "max-[760px]:grid" : "max-[760px]:hidden"}`} id="main-navigation" aria-label="Navigasi utama">
          <a className="active flex w-full items-center gap-3 border-l-[3px] border-transparent px-7 py-[11px] text-xs text-app-text hover:border-l-app-accent hover:bg-app-accent-soft hover:text-app-accent [&.active]:border-l-app-accent [&.active]:bg-app-accent-soft [&.active]:text-app-accent max-[760px]:whitespace-nowrap max-[760px]:border-l-0 max-[760px]:px-3.5" href="#hari-ini" onClick={() => setMenuOpen(false)}><House size={17} />Dashboard</a>
          <a className="flex w-full items-center gap-3 border-l-[3px] border-transparent px-7 py-[11px] text-xs text-app-text hover:border-l-app-accent hover:bg-app-accent-soft hover:text-app-accent max-[760px]:whitespace-nowrap max-[760px]:border-l-0 max-[760px]:px-3.5" href="#ringkasan" onClick={() => setMenuOpen(false)}><CalendarDays size={17} />Ringkasan</a>
          <a className="flex w-full items-center gap-3 border-l-[3px] border-transparent px-7 py-[11px] text-xs text-app-text hover:border-l-app-accent hover:bg-app-accent-soft hover:text-app-accent max-[760px]:whitespace-nowrap max-[760px]:border-l-0 max-[760px]:px-3.5" href="#rincian" onClick={() => setMenuOpen(false)}><Table size={17} />Rincian</a>
          <a className="flex w-full items-center gap-3 border-l-[3px] border-transparent px-7 py-[11px] text-xs text-app-text hover:border-l-app-accent hover:bg-app-accent-soft hover:text-app-accent max-[760px]:whitespace-nowrap max-[760px]:border-l-0 max-[760px]:px-3.5" href="#tutup-hari" onClick={() => setMenuOpen(false)}><Check size={17} />Tutup hari</a>
        </nav>
        <form className={`mt-auto max-[760px]:order-4 max-[760px]:m-0 max-[760px]:w-full ${menuOpen ? "max-[760px]:block" : "max-[760px]:hidden"}`} action={logout}><button className="flex w-full items-center gap-3 border-l-[3px] border-transparent px-7 py-[11px] text-xs text-app-text max-[760px]:px-3.5"><LogOut size={17} />Keluar</button></form>
      </aside>

      <div className="min-w-0 flex-1 -ml-5 rounded-l-3xl bg-app-bg px-[clamp(20px,2.4vw,40px)] py-7 max-[760px]:m-0 max-[760px]:rounded-none max-[760px]:p-4" id="hari-ini">
        <header className="sticky top-0 z-[15] flex gap-3 bg-app-bg py-2.5 max-[760px]:static max-[760px]:flex-col-reverse max-[760px]:p-0">
          <form className="flex min-w-0 flex-1 items-center gap-2 rounded-[10px] bg-app-surface py-[5px] pr-1.5 pl-[18px] focus-within:shadow-[0_0_0_2px_var(--app-accent)]" onSubmit={submitEntry}>
            <input className="min-w-0 flex-1 border-0 bg-transparent py-2 text-xs outline-none disabled:cursor-not-allowed disabled:opacity-60" aria-label="Catatan pemasukan, belanja, atau pembayaran utang" value={entry} disabled={locked} onChange={(e) => { stopVoice(); setEntry(e.target.value); }} placeholder={locked ? "Hari ini sudah ditutup" : "Contoh: tadi dapet 350 ribu, bayar utang 100 ribu"} />
            <button type="button" className={`grid rounded-full p-1.5 text-app-muted disabled:cursor-not-allowed disabled:opacity-50 ${listening ? "bg-app-warning text-app-accent-foreground" : ""}`} disabled={locked} onClick={startVoice} aria-label={listening ? "Hentikan rekaman" : "Catat dengan suara"}><Mic size={18} /></button>
            <button type="submit" className="rounded-[7px] bg-app-accent px-4 py-2 text-xs font-bold text-app-accent-foreground disabled:cursor-not-allowed disabled:opacity-60" disabled={saving || locked}>Catat</button>
          </form>
          <div className="flex items-center gap-2.5 rounded-[10px] bg-app-surface py-[5px] pr-5 pl-2">
            <span className="grid size-8 place-items-center rounded-lg bg-app-accent-soft font-bold text-app-accent">{user.name[0].toUpperCase()}</span>
            <span className="grid"><small className="text-[11px] text-app-muted">{user.shopName}</small><strong className="text-[11px]">{user.name}</strong></span>
          </div>
        </header>

        {!locked && (
          <div className="mt-2 flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] text-app-muted">
            Coba:
            {["tadi dapet 350 ribu", "belanja telur 80 ribu", "bayar utang 100 ribu"].map((example) => (
              <button className="p-0 text-[11px] text-app-accent" key={example} type="button" onClick={() => { stopVoice(); setEntry(example); }}>“{example}”</button>
            ))}
          </div>
        )}
        <p className="my-1.5 min-h-[18px] text-xs text-app-accent" role="status">{notice}</p>

        {locked && (
          <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-app-attention/30 bg-app-attention-soft px-3.5 py-3 text-xs text-app-attention" role="status">
            <Lock className="shrink-0" size={16} />
            <p className="min-w-0 flex-1">Toko sudah ditutup hari ini. Pencatatan baru dikunci sampai kamu membuka kembali hari ini.</p>
            <button type="button" className="font-bold underline disabled:cursor-wait disabled:opacity-60" disabled={saving} onClick={() => save({ type: "reopen" }, "Hari ini dibuka kembali. Kamu bisa lanjut mencatat.")}>Buka kembali</button>
          </div>
        )}

        <div className="mb-3 flex items-center justify-between gap-3 max-[760px]:flex-col max-[760px]:items-start" id="ringkasan">
          <div>
            <h1 className="text-[19px] font-bold">Ringkasan {periodLabel}</h1>
            <small className="text-[11px] text-app-muted">{formatDate(today, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · Hari ke-{getStreak(records, today)} kamu mencatat</small>
          </div>
          <div className="flex flex-wrap gap-1 rounded-[10px] bg-app-surface p-1" role="group" aria-label="Pilih periode">
            {PERIODS.map((p) => (
              <button className={`rounded-[7px] px-3.5 py-2 text-xs ${period === p.id ? "bg-app-accent font-bold text-app-accent-foreground" : ""}`} key={p.id} type="button" aria-pressed={period === p.id} onClick={() => setPeriod(p.id)}>{p.label}</button>
            ))}
          </div>
        </div>

        <section className="grid grid-cols-5 gap-3 max-[1050px]:grid-cols-2 max-[440px]:grid-cols-1" aria-label={`Ringkasan keuangan ${periodLabel}`}>
          <StatCard active icon={<Wallet size={18} />} label="Uang masuk" value={formatRupiah(total.income)} now={total.income} before={previous?.income ?? null} note={compare(previous?.income)} onAdd={locked ? undefined : () => openAmount("income")} />
          <StatCard icon={<ShoppingBag size={18} />} label="Belanja stok" value={formatRupiah(total.spending)} now={total.spending} before={previous?.spending ?? null} upIsGood={false} note={compare(previous?.spending)} onAdd={locked ? undefined : () => openAmount("spending")} />
          <StatCard icon={<Wallet size={18} />} label="Utang" value={formatRupiah(total.debt)} now={total.debt} before={previous?.debt ?? null} upIsGood={false} note={compare(previous?.debt ?? null)} onAdd={locked ? undefined : () => openAmount("debt")} />
          <StatCard icon={<PiggyBank size={18} />} label="Bersih" value={formatRupiah(net)} now={net} before={previous ? previous.income - previous.spending - previous.debt : null} note="Uang masuk dikurangi belanja dan utang" />
          <StatCard icon={<Percent size={18} />} label="Persentase bersih" value={percentText(margin)} now={margin} before={previous ? getMargin(previous) : null} note={health.label} />
        </section>

        <dl className="mt-3 grid grid-cols-4 gap-3 max-[1050px]:grid-cols-2 max-[440px]:grid-cols-1">
          <div className="rounded-xl bg-app-surface px-[18px] py-3.5"><dt className="text-[11px] text-app-muted">Rata-rata masuk per hari berjualan</dt><dd className="mt-1.5 text-[15px] font-bold">{formatRupiah(incomeDays ? Math.round(total.income / incomeDays) : 0)}</dd></div>
          <div className="rounded-xl bg-app-surface px-[18px] py-3.5"><dt className="text-[11px] text-app-muted">Penjualan tertinggi</dt><dd className="mt-1.5 text-[15px] font-bold">{best ? formatRupiah(best.income) : "–"}</dd>{best && <small className="text-[11px] text-app-muted">{formatDate(best.date, { day: "numeric", month: "long", year: "numeric" })}</small>}</div>
          <div className="rounded-xl bg-app-surface px-[18px] py-3.5"><dt className="text-[11px] text-app-muted">Hari tercatat</dt><dd className="mt-1.5 text-[15px] font-bold">{rows.length} hari</dd></div>
          <div className="rounded-xl bg-app-surface px-[18px] py-3.5"><dt className="text-[11px] text-app-muted">Hari untung / rugi</dt><dd className="mt-1.5 text-[15px] font-bold"><span className="text-app-accent">{profitDays}</span> / <span className="text-app-warning">{lossDays}</span></dd></div>
        </dl>

        <div className="mt-3 grid grid-cols-[minmax(0,2.2fr)_minmax(300px,1fr)] items-start gap-3 max-[1050px]:grid-cols-1">
          <section className="self-stretch rounded-xl bg-app-surface p-5">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-[19px] font-bold">Analitik Penjualan</h2>
              <div className="flex gap-4 text-xs"><span><i className="mr-1.5 inline-block size-2.5 rounded-[3px] bg-app-accent" />Masuk</span><span><i className="mr-1.5 inline-block size-2.5 rounded-[3px] bg-app-warning" />Belanja</span><span><i className="mr-1.5 inline-block size-2.5 rounded-[3px] bg-app-attention" />Utang</span></div>
            </div>
            <Chart key={period} points={points} monthly={monthly} />
          </section>

          <section className="rounded-xl bg-app-surface p-4">
            <h3 className="mb-3 flex items-center gap-1.5 text-sm font-bold"><Leaf size={15} /> Kesehatan Usaha · {periodLabel}</h3>
            <span className={`mb-2 inline-block rounded-full px-2.5 py-1 text-[11px] font-bold ${health.tone === "healthy" ? "bg-app-accent-soft text-app-accent" : health.tone === "attention" ? "bg-app-attention-soft text-app-attention" : health.tone === "danger" ? "bg-app-danger-soft text-app-danger" : "bg-app-bg text-app-muted"}`}>{health.label}</span>
            <Donut income={total.income} spending={total.spending} debt={total.debt} />
            <p className="text-xs leading-[1.6] text-app-muted">
              {health.tone === "neutral" ? "Belum ada catatan pada periode ini."
                : margin === null ? "Belanja stok sudah tercatat, tetapi belum ada uang masuk."
                : `Dari setiap Rp100 uang masuk, Rp${Math.round(100 - margin)} dipakai untuk belanja dan utang.`}
            </p>
            <p className="text-xs leading-[1.6] text-app-muted">Sehat: total belanja dan utang maksimal 60%. Perlu perhatian: di atas 60% sampai 80%. Bahaya: di atas 80%.</p>
          </section>

          <section className="rounded-xl bg-app-surface p-4" id="rincian">
            <div className="mb-5 flex items-center justify-between gap-3"><h2 className="text-[19px] font-bold">Rincian Harian</h2><small className="text-[11px] text-app-muted">{rows.length} catatan</small></div>
            {rows.length === 0 ? <p className="text-xs leading-[1.6] text-app-muted">Belum ada catatan pada periode ini.</p> : (
              <div className="max-h-[460px] overflow-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" tabIndex={0} role="region" aria-label="Tabel rincian harian">
                <table className="w-full border-collapse whitespace-nowrap text-xs">
                  <thead><tr>{["Tanggal", "Kotor", "Belanja", "Utang", "Bersih", "% Bersih", "Kondisi", "Ditutup"].map((heading) => <th className="sticky top-0 border-b border-app-line bg-app-surface px-2 py-2.5 text-left font-normal text-app-muted" key={heading}>{heading}</th>)}</tr></thead>
                  <tbody>
                    {[...rows].reverse().map((row) => {
                      const state = getDailyHealth(row.income, row.spending, row.debt);
                      return (
                        <tr key={row.date}>
                          <td className="border-b border-app-line px-2 py-2.5">{formatDate(row.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</td>
                          <td className="border-b border-app-line px-2 py-2.5">{formatRupiah(row.income)}</td>
                          <td className="border-b border-app-line px-2 py-2.5">{formatRupiah(row.spending)}</td>
                          <td className="border-b border-app-line px-2 py-2.5">{formatRupiah(row.debt)}</td>
                          <td className={`border-b border-app-line px-2 py-2.5 ${row.income < row.spending + row.debt ? "text-app-warning" : "text-app-accent"}`}>{formatRupiah(row.income - row.spending - row.debt)}</td>
                          <td className="border-b border-app-line px-2 py-2.5">{percentText(getMargin(row))}</td>
                          <td className="border-b border-app-line px-2 py-2.5"><span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold ${state.tone === "healthy" ? "bg-app-accent-soft text-app-accent" : state.tone === "attention" ? "bg-app-attention-soft text-app-attention" : state.tone === "danger" ? "bg-app-danger-soft text-app-danger" : "bg-app-bg text-app-muted"}`}>{state.label}</span></td>
                          <td className="border-b border-app-line px-2 py-2.5">{row.closed ? "Ya" : "Belum"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="rounded-xl bg-app-surface p-4" id="tutup-hari">
            <h3 className="mb-3 flex items-center gap-1.5 text-sm font-bold"><Check size={15} /> Hari Ini</h3>
            <dl className="mb-0 grid grid-cols-[1fr_auto] gap-2.5 text-[13px]">
              <dt>Masuk</dt><dd className="m-0 font-bold">{formatRupiah(record.income)}</dd>
              <dt>Belanja stok</dt><dd className="m-0 font-bold">{formatRupiah(record.spending)}</dd>
              <dt>Utang</dt><dd className="m-0 font-bold">{formatRupiah(record.debt)}</dd>
              <dt>Bersih</dt><dd className="m-0 font-bold">{formatRupiah(record.income - record.spending - record.debt)}</dd>
              <dt>Kondisi</dt><dd className="m-0 font-bold">{todayHealth.label}</dd>
            </dl>
            {record.closed
              ? <>
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-app-accent"><Check size={15} /> Hari ini sudah ditutup.</p>
                  <button type="button" className="mt-3 block w-full rounded-lg bg-app-accent p-2.5 text-center text-xs font-bold text-app-accent-foreground disabled:cursor-wait disabled:opacity-60" disabled={saving} onClick={() => save({ type: "reopen" }, "Hari ini dibuka kembali. Kamu bisa lanjut mencatat.")}>Buka kembali hari ini</button>
                </>
              : <button type="button" className="mt-3 block w-full rounded-lg bg-app-accent p-2.5 text-center text-xs font-bold text-app-accent-foreground disabled:cursor-wait disabled:opacity-60" onClick={() => setClosing(true)}>Tutup hari ini</button>}
            <button type="button" className="mt-3 block w-full rounded-lg bg-app-bg p-2.5 text-center text-xs disabled:cursor-not-allowed disabled:opacity-60" disabled={saving || locked} onClick={() => { if (window.confirm("Reset catatan hari ini?")) save({ type: "reset" }, "Catatan hari ini direset."); }}>Reset hari ini</button>
          </section>
        </div>
      </div>

      {amountType && (
        <Modal title={`Tambah ${amountType === "income" ? "pemasukan" : amountType === "spending" ? "belanja stok" : "utang"}`} onClose={() => setAmountType(null)}>
          <form className="[&_label]:text-xs" onSubmit={submitAmount}>
            <label htmlFor="amount">Nominal (Rp)</label>
            <input className="mt-1.5 mb-3 w-full rounded-lg border border-app-line bg-app-bg px-3 py-2.5" id="amount" autoFocus value={amountInput} onChange={(e) => setAmountInput(e.target.value)} placeholder="Contoh: 350 ribu" />
            <p className="my-1.5 min-h-[18px] text-xs text-app-accent" role="status">{notice}</p>
            <button type="submit" className="mt-3 block w-full rounded-lg bg-app-accent p-2.5 text-center text-xs font-bold text-app-accent-foreground disabled:cursor-wait disabled:opacity-60" disabled={saving}>Simpan catatan</button>
          </form>
        </Modal>
      )}

      {closing && (
        <Modal title="Berhenti sebentar." onClose={() => setClosing(false)}>
          <p className="text-xs leading-[1.6] text-app-muted">Hari ini kamu sudah mencatat perjalanan usahamu. Tarik napas, lihat usahamu sudah sampai di sini.</p>
          <dl className="mt-3 grid grid-cols-[1fr_auto] gap-2 text-[13px]">
            <dt>Masuk</dt><dd className="m-0 font-bold">{formatRupiah(record.income)}</dd>
            <dt>Belanja stok</dt><dd className="m-0 font-bold">{formatRupiah(record.spending)}</dd>
            <dt>Utang</dt><dd className="m-0 font-bold">{formatRupiah(record.debt)}</dd>
            <dt>Kondisi hari ini</dt><dd className="m-0 font-bold">{todayHealth.label}</dd>
          </dl>
          <button type="button" className="mt-3 block w-full rounded-lg bg-app-accent p-2.5 text-center text-xs font-bold text-app-accent-foreground disabled:cursor-wait disabled:opacity-60" disabled={saving} onClick={async () => { await save({ type: "close" }, "Hari ini sudah ditutup dan pencatatan dikunci. Istirahat dulu, besok lanjut lagi."); stopVoice(); setClosing(false); }}>Tutup hari dengan tenang</button>
          <button type="button" className="mt-3 block w-full rounded-lg bg-app-bg p-2.5 text-center text-xs" onClick={() => setClosing(false)}>Kembali ke catatan</button>
        </Modal>
      )}
    </main>
  );
}