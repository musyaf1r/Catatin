"use client";

import { ArrowDown, ArrowUp, CalendarDays, Check, House, Leaf, LogOut, Menu, Mic, Percent, PiggyBank, Plus, ShoppingBag, Table, Wallet, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  type Change, dateKey, EMPTY_RECORD, formatRupiah, getDailyHealth, getMargin, getPeriod,
  getStreak, parseAmount, parseEntry, type PeriodId, PERIODS, type Records,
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
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  }
}

type AmountType = "income" | "spending";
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
    <dialog ref={ref} className="dialog" onClose={onClose} aria-label={title}>
      <button type="button" className="dialog-close" onClick={onClose} aria-label="Tutup"><X size={18} /></button>
      <h2>{title}</h2>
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
    <article className={`stat${active ? " active" : ""}`}>
      <div className="stat-title">{icon}<span>{label}</span></div>
      {onAdd && <button type="button" className="stat-add" onClick={onAdd} aria-label={`Tambah ${label.toLowerCase()} hari ini`}><Plus size={16} /></button>}
      <div className="stat-value">
        <strong>{value}</strong>
        {change !== null && (
          <span className={up === upIsGood ? "good" : "bad"}>
            {up ? "+" : ""}{Math.round(change)}% {up ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
          </span>
        )}
      </div>
      <small>{note}</small>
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

  if (!today) return <main className="loading">Memuat catatan…</main>;

  const record = records[today] ?? EMPTY_RECORD;
  const { rows, points, monthly, total, previous } = getPeriod(records, today, period);
  const periodLabel = PERIODS.find((p) => p.id === period)!.label;
  const health = getDailyHealth(total.income, total.spending);
  const todayHealth = getDailyHealth(record.income, record.spending);
  const net = total.income - total.spending;
  const margin = getMargin(total);
  const best = rows.reduce<(typeof rows)[number] | null>((top, row) => (row.income > (top?.income ?? 0) ? row : top), null);
  const incomeDays = rows.filter((row) => row.income > 0).length;
  const profitDays = rows.filter((row) => row.income > row.spending).length;
  const lossDays = rows.filter((row) => row.income < row.spending).length;
  const compare = (value: number | undefined) =>
    value === undefined ? "Seluruh catatan" : `Periode sebelumnya ${formatRupiah(value)}`;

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
    const parsed = parseEntry(entry);
    if ("error" in parsed) return setNotice(parsed.error);
    const message = `Berhasil mencatat pemasukan ${formatRupiah(parsed.income)} dan belanja stok ${formatRupiah(parsed.spending)}.`;
    if (await save({ type: "add", ...parsed }, message)) setEntry("");
  }

  async function submitAmount(event: React.FormEvent) {
    event.preventDefault();
    const amount = parseAmount(amountInput);
    if (!amount || !amountType) return setNotice("Masukkan nominal lebih dari nol.");
    const change: Change = { type: "add", income: 0, spending: 0, [amountType]: amount };
    const label = amountType === "income" ? "Pemasukan" : "Belanja stok";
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
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Recognition) return setNotice("Browser ini belum mendukung input suara. Kamu tetap bisa mengetik catatan.");
    const recognition = new Recognition();
    let base = ""; // teks sesi sebelumnya; browser mengosongkan hasil tiap sesi baru
    let text = "";
    recognition.lang = "id-ID";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results, (result) => result[0].transcript).join("").trim();
      if (!transcript) return;
      text = `${base} ${transcript}`.trim();
      setEntry(text);
      setNotice("Mendengarkan… tekan mic lagi untuk berhenti.");
    };
    recognition.onerror = (event) => {
      if (event.error === "no-speech") return; // hening saja, tetap menyala
      stopVoice();
      setNotice(`Suara gagal (${event.error}). Coba lagi atau ketik catatanmu.`);
    };
    recognition.onend = () => {
      // Browser mematikan sendiri saat hening; sambung lagi sampai mic ditekan.
      base = text;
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
    <main className="app">
      <aside className={`sidebar${menuOpen ? " menu-open" : ""}`}>
        <Link className="brand" href="/">
          <Image className="brand-icon" src="/icon.png" alt="" width={36} height={36} />
          <span className="brand-name"><span>cata</span><span>tin</span></span>
        </Link>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? "Tutup menu" : "Buka menu"} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav id="main-navigation" aria-label="Navigasi utama">
          <a className="nav-item active" href="#hari-ini" onClick={() => setMenuOpen(false)}><House size={17} />Dashboard</a>
          <a className="nav-item" href="#ringkasan" onClick={() => setMenuOpen(false)}><CalendarDays size={17} />Ringkasan</a>
          <a className="nav-item" href="#rincian" onClick={() => setMenuOpen(false)}><Table size={17} />Rincian</a>
          <a className="nav-item" href="#tutup-hari" onClick={() => setMenuOpen(false)}><Check size={17} />Tutup hari</a>
        </nav>
        <form className="sidebar-exit" action={logout}><button className="nav-item"><LogOut size={17} />Keluar</button></form>
      </aside>

      <div className="content" id="hari-ini">
        <header className="topbar">
          <form className="entry" onSubmit={submitEntry}>
            <input aria-label="Catatan pemasukan atau belanja" value={entry} onChange={(e) => { stopVoice(); setEntry(e.target.value); }} placeholder="Contoh: tadi dapet 350 ribu, belanja telur 80 ribu" />
            <button type="button" className={`mic${listening ? " listening" : ""}`} onClick={startVoice} aria-label={listening ? "Hentikan rekaman" : "Catat dengan suara"}><Mic size={18} /></button>
            <button type="submit" className="entry-submit" disabled={saving}>Catat</button>
          </form>
          <div className="profile">
            <span className="avatar">{user.name[0].toUpperCase()}</span>
            <span><small>{user.shopName}</small><strong>{user.name}</strong></span>
          </div>
        </header>

        <div className="hint">
          Coba:
          {["tadi dapet 350 ribu", "belanja telur 80 ribu"].map((example) => (
            <button key={example} type="button" onClick={() => { stopVoice(); setEntry(example); }}>“{example}”</button>
          ))}
        </div>
        <p className="notice" role="status">{notice}</p>

        <div className="heading" id="ringkasan">
          <div>
            <h1>Ringkasan {periodLabel}</h1>
            <small>{formatDate(today, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · Hari ke-{getStreak(records, today)} kamu mencatat</small>
          </div>
          <div className="periods" role="group" aria-label="Pilih periode">
            {PERIODS.map((p) => (
              <button key={p.id} type="button" aria-pressed={period === p.id} onClick={() => setPeriod(p.id)}>{p.label}</button>
            ))}
          </div>
        </div>

        <section className="stats" aria-label={`Ringkasan keuangan ${periodLabel}`}>
          <StatCard active icon={<Wallet size={18} />} label="Uang masuk" value={formatRupiah(total.income)} now={total.income} before={previous?.income ?? null} note={compare(previous?.income)} onAdd={() => openAmount("income")} />
          <StatCard icon={<ShoppingBag size={18} />} label="Belanja stok" value={formatRupiah(total.spending)} now={total.spending} before={previous?.spending ?? null} upIsGood={false} note={compare(previous?.spending)} onAdd={() => openAmount("spending")} />
          <StatCard icon={<PiggyBank size={18} />} label="Bersih" value={formatRupiah(net)} now={net} before={previous ? previous.income - previous.spending : null} note="Uang masuk dikurangi belanja stok" />
          <StatCard icon={<Percent size={18} />} label="Persentase bersih" value={percentText(margin)} now={margin} before={previous ? getMargin(previous) : null} note={health.label} />
        </section>

        <dl className="facts">
          <div><dt>Rata-rata masuk per hari berjualan</dt><dd>{formatRupiah(incomeDays ? Math.round(total.income / incomeDays) : 0)}</dd></div>
          <div><dt>Penjualan tertinggi</dt><dd>{best ? formatRupiah(best.income) : "–"}</dd>{best && <small>{formatDate(best.date, { day: "numeric", month: "long", year: "numeric" })}</small>}</div>
          <div><dt>Hari tercatat</dt><dd>{rows.length} hari</dd></div>
          <div><dt>Hari untung / rugi</dt><dd><span className="good">{profitDays}</span> / <span className="bad">{lossDays}</span></dd></div>
        </dl>

        <div className="columns">
          <section className="card analytics">
            <div className="card-head">
              <h2>Analitik Penjualan</h2>
              <div className="chart-key"><span><i className="key net" />Masuk</span><span><i className="key spend" />Belanja</span></div>
            </div>
            <Chart key={period} points={points} monthly={monthly} />
          </section>

          <section className="card">
            <h3><Leaf size={15} /> Kesehatan Usaha · {periodLabel}</h3>
            <span className={`pill ${health.tone}`}>{health.label}</span>
            <Donut income={total.income} spending={total.spending} />
            <p className="muted">
              {health.tone === "neutral" ? "Belum ada catatan pada periode ini."
                : margin === null ? "Belanja stok sudah tercatat, tetapi belum ada uang masuk."
                : `Dari setiap Rp100 uang masuk, Rp${Math.round(100 - margin)} dipakai belanja stok.`}
            </p>
            <p className="muted">Sehat: belanja maksimal 60%. Perlu perhatian: di atas 60% sampai 80%. Bahaya: di atas 80%.</p>
          </section>

          <section className="card" id="rincian">
            <div className="card-head"><h2>Rincian Harian</h2><small>{rows.length} catatan</small></div>
            {rows.length === 0 ? <p className="muted">Belum ada catatan pada periode ini.</p> : (
              <div className="table-scroll" tabIndex={0} role="region" aria-label="Tabel rincian harian">
                <table className="detail">
                  <thead><tr><th>Tanggal</th><th>Kotor</th><th>Belanja</th><th>Bersih</th><th>% Bersih</th><th>Kondisi</th><th>Ditutup</th></tr></thead>
                  <tbody>
                    {[...rows].reverse().map((row) => {
                      const state = getDailyHealth(row.income, row.spending);
                      return (
                        <tr key={row.date}>
                          <td>{formatDate(row.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</td>
                          <td>{formatRupiah(row.income)}</td>
                          <td>{formatRupiah(row.spending)}</td>
                          <td className={row.income < row.spending ? "bad" : "good"}>{formatRupiah(row.income - row.spending)}</td>
                          <td>{percentText(getMargin(row))}</td>
                          <td><span className={`pill ${state.tone}`}>{state.label}</span></td>
                          <td>{row.closed ? "Ya" : "Belum"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="card" id="tutup-hari">
            <h3><Check size={15} /> Hari Ini</h3>
            <dl className="today">
              <dt>Masuk</dt><dd>{formatRupiah(record.income)}</dd>
              <dt>Belanja stok</dt><dd>{formatRupiah(record.spending)}</dd>
              <dt>Bersih</dt><dd>{formatRupiah(record.income - record.spending)}</dd>
              <dt>Kondisi</dt><dd>{todayHealth.label}</dd>
            </dl>
            {record.closed
              ? <p className="closed"><Check size={15} /> Hari ini sudah ditutup. Sampai besok!</p>
              : <button type="button" className="primary" onClick={() => setClosing(true)}>Tutup hari ini</button>}
            <button type="button" className="secondary" disabled={saving} onClick={() => { if (window.confirm("Reset catatan hari ini?")) save({ type: "reset" }, "Catatan hari ini direset."); }}>Reset hari ini</button>
          </section>
        </div>
      </div>

      {amountType && (
        <Modal title={`Tambah ${amountType === "income" ? "pemasukan" : "belanja stok"}`} onClose={() => setAmountType(null)}>
          <form onSubmit={submitAmount}>
            <label htmlFor="amount">Nominal (Rp)</label>
            <input id="amount" autoFocus value={amountInput} onChange={(e) => setAmountInput(e.target.value)} placeholder="Contoh: 350 ribu" />
            <p className="notice" role="status">{notice}</p>
            <button type="submit" className="primary" disabled={saving}>Simpan catatan</button>
          </form>
        </Modal>
      )}

      {closing && (
        <Modal title="Berhenti sebentar." onClose={() => setClosing(false)}>
          <p className="muted">Hari ini kamu sudah mencatat perjalanan usahamu. Tarik napas, lihat usahamu sudah sampai di sini.</p>
          <dl>
            <dt>Masuk</dt><dd>{formatRupiah(record.income)}</dd>
            <dt>Belanja stok</dt><dd>{formatRupiah(record.spending)}</dd>
            <dt>Kondisi hari ini</dt><dd>{todayHealth.label}</dd>
          </dl>
          <button type="button" className="primary" disabled={saving} onClick={async () => { await save({ type: "close" }, "Hari ini sudah ditutup. Istirahat dulu, besok lanjut lagi."); setClosing(false); }}>Tutup hari dengan tenang</button>
          <button type="button" className="secondary" onClick={() => setClosing(false)}>Kembali ke catatan</button>
        </Modal>
      )}
    </main>
  );
}