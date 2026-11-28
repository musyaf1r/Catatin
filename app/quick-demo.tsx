"use client";

import { Mic } from "lucide-react";
import { useState } from "react";

const SAMPLES = [
  "tadi dapet 350 ribu, belanja telur 80 ribu",
  "penjualan kopi 620 ribu, beli susu dan es 195 ribu",
  "masuk 210 ribu, belanja minyak goreng 150 ribu",
];
const CHIPS = ["Dapet 350rb, belanja telur 80rb", "Kopi 620rb, beli susu 195rb", "Masuk 210rb, belanja minyak 150rb"];
const VOICE_FALLBACK = [
  "penjualan pagi 480 ribu, belanja ayam dan bumbu 165 ribu",
  "dapet 725 ribu hari ini, beli gas dan minyak 140 ribu",
  "warung rame masuk 950 ribu, belanja stok beras 310 ribu",
];

type Recognition = {
  lang: string;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: () => void;
  onend: () => void;
  start: () => void;
};

const rp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

// Dengan satuan (rb/jt) titik/koma = desimal ("1,5 jt"); tanpa satuan titik = pemisah ribuan ("350.000").
function amount(num: string, unit?: string) {
  if (!unit) return parseFloat(num.replace(/\./g, "").replace(",", "."));
  const n = parseFloat(num.replace(",", "."));
  return /^(jt|juta)/.test(unit) ? n * 1e6 : n * 1e3;
}

// shortcut: pola kata kunci sederhana (demo), ganti parser sungguhan kalau dipakai untuk data asli.
function analyze(text: string) {
  let masuk = 0;
  let belanja = 0;
  for (const clause of text.toLowerCase().split(/[,;]+/)) {
    const expense = /belanja|beli|keluar|stok|modal|bayar/.test(clause);
    for (const m of clause.matchAll(/(\d+(?:[.,]\d+)?)\s*(ribu|rb|juta|jt)?/g)) {
      if (expense) belanja += amount(m[1], m[2]);
      else masuk += amount(m[1], m[2]);
    }
  }
  return { masuk, belanja };
}

function status(masuk: number, belanja: number) {
  if (masuk === 0 && belanja === 0) return { label: "Belum ada data", cls: "bg-app-strong text-app-muted" };
  const pct = masuk > 0 ? (belanja / masuk) * 100 : Infinity;
  if (pct <= 60) return { label: "Sehat", cls: "bg-app-accent text-app-accent-foreground" };
  if (pct <= 80) return { label: "Perlu Perhatian", cls: "bg-app-warning text-app-bg" };
  return { label: "Bahaya", cls: "bg-red-500/20 text-red-300" };
}

export default function QuickDemo() {
  const [value, setValue] = useState(SAMPLES[0]);
  const [submitted, setSubmitted] = useState(SAMPLES[0]);
  const [voice, setVoice] = useState("Talk-to-Text · Demo Interaktif");
  const [listening, setListening] = useState(false);

  const { masuk, belanja } = analyze(submitted);
  const bersih = masuk - belanja;
  const persen = masuk > 0 ? Math.max(0, (bersih / masuk) * 100) : 0;
  const kondisi = status(masuk, belanja);

  const run = (text: string) => {
    setValue(text);
    setSubmitted(text);
  };

  const listen = () => {
    if (listening) return;
    const w = window as unknown as {
      SpeechRecognition?: new () => Recognition;
      webkitSpeechRecognition?: new () => Recognition;
    };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    const sample = () => {
      run(VOICE_FALLBACK[Math.floor(Math.random() * VOICE_FALLBACK.length)]);
      setVoice("Tercatat dari suara!");
    };
    setListening(true);
    setVoice("Mendengarkan suara...");
    if (!Ctor) {
      sample();
      setListening(false);
      return;
    }
    const rec = new Ctor();
    rec.lang = "id-ID";
    rec.onresult = (e) => {
      run(e.results[0][0].transcript);
      setVoice("Tercatat dari suara!");
    };
    rec.onerror = sample;
    rec.onend = () => setListening(false);
    rec.start();
  };

  const stat = "flex flex-col justify-between gap-1 rounded-2xl border border-app-line bg-app-strong p-4";

  return (
    <div className="flex flex-col gap-6 rounded-3xl border border-app-line bg-app-surface p-6 md:p-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="flex flex-col gap-2">
          <h2 className="text-balance text-[32px] leading-10 font-bold tracking-tight">Ngomong doang, langsung tercatat</h2>
          <p className="max-w-prose text-[15px] leading-6 text-app-muted">
            Lagi sibuk melayani pembeli? Tekan ikon mikrofon dan ucapkan transaksimu—hemat waktu tanpa perlu mengetik panjang.
          </p>
        </div>
        <span className="text-xs font-medium text-app-accent" role="status">{voice}</span>
      </div>

      <form
        className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center"
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(value);
        }}
      >
        <label className="sr-only" htmlFor="quick-note">Ketik atau ucapkan catatan penjualan dan belanja</label>
        <input
          id="quick-note"
          className="flex-1 rounded-xl border border-app-line bg-app-bg px-4 py-3 text-[15px] text-app-text placeholder:text-app-muted focus:border-app-accent focus:outline-none focus:ring-2 focus:ring-app-accent/20"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Contoh: tadi dapet 350 ribu, belanja telur 80 ribu"
        />
        <button
          className={`grid size-11 shrink-0 place-items-center rounded-xl border border-app-line transition-colors hover:border-app-accent ${listening ? "bg-app-accent text-app-accent-foreground" : "bg-app-strong text-app-accent"}`}
          type="button"
          aria-label="Rekam suara untuk mencatat transaksi"
          title="Coba bicara (Talk-to-Text)"
          onClick={listen}
        >
          <Mic size={20} />
        </button>
        <button className="rounded-xl bg-app-accent px-6 py-3 text-sm font-semibold text-app-accent-foreground transition-opacity hover:opacity-90" type="submit">
          Catat
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-app-muted">Contoh cepat:</span>
        {CHIPS.map((label, i) => (
          <button
            className="rounded-full border border-app-line bg-app-strong px-3 py-1.5 text-[13px] text-app-muted transition-colors hover:border-app-accent"
            type="button"
            key={label}
            onClick={() => run(SAMPLES[i])}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className={stat}>
          <span className="text-xs font-medium text-app-muted">Uang Masuk</span>
          <span className="text-2xl font-bold text-app-accent tabular-nums">{rp(masuk)}</span>
        </div>
        <div className={stat}>
          <span className="text-xs font-medium text-app-muted">Belanja Stok</span>
          <span className="text-2xl font-bold text-app-warning tabular-nums">{rp(belanja)}</span>
        </div>
        <div className={stat}>
          <span className="text-xs font-medium text-app-muted">Laba Bersih</span>
          <span className="text-2xl font-bold tabular-nums">{(bersih < 0 ? "-" : "") + rp(Math.abs(bersih))}</span>
        </div>
        <div className={stat}>
          <span className="text-xs font-medium text-app-muted">Kondisi Usaha</span>
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold tabular-nums">{persen.toFixed(1).replace(".", ",")}% bersih</span>
            <span className={`rounded-full px-3 py-1 text-xs font-medium ${kondisi.cls}`} role="status">{kondisi.label}</span>
          </div>
        </div>
      </div>
    </div>
  );
}