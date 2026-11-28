export type DailyRecord = { income: number; spending: number; debt: number; closed: boolean };
export type Records = Record<string, DailyRecord>; // kunci: "YYYY-MM-DD"
export type Change =
  | { type: "add"; income: number; spending: number; debt: number }
  | { type: "close" }
  | { type: "reopen" }
  | { type: "reset" };

export const EMPTY_RECORD: DailyRecord = { income: 0, spending: 0, debt: 0, closed: false };
export const MAX_AMOUNT = 1_000_000_000_000;
export const LOCKED_NOTICE =
  "Toko sudah ditutup hari ini, jadi catatan baru tidak bisa ditambahkan. Buka kembali hari ini kalau ingin lanjut mencatat.";

export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

export function dateKey(date = new Date()) {
  return date.toLocaleDateString("sv-SE");
}

/** Tanggal `days` hari sebelum `key`. */
export function daysBefore(key: string, days: number) {
  const date = new Date(`${key}T12:00:00`);
  date.setDate(date.getDate() - days);
  return dateKey(date);
}

// "350.000" (titik ribuan), "1,5 juta", "80rb", "20k"
const AMOUNT = /(\d{1,3}(?:\.\d{3})+(?!\d)|\d+(?:[.,]\d+)?)\s*(?:(juta|jt|ribu|rb|k)(?![a-z]))?/gi;
const SPENDING = /(belanja|beli|kulak|pengeluaran|stok|modal|bayar|biaya|ongkos|transport)/;
const INCOME = /(dapat|dapet|pemasukan|pendapatan|masuk|jualan|terjual|omzet|terima|menerima|jual|piutang)/;
const DEBT = /(utang|hutang)/;
const DEBT_PAYMENT = /\b(?:bayar|membayar|pembayaran|pelunasan|melunasi|melunaskan|lunas|dilunasi|dibayar|terbayar|menyelesaikan|diselesaikan|selesaikan|menyicil|mencicil|mengangsur|angsuran|menutup|tutup|ditutup)\b.*\b(?:utang|hutang|tagihan)\b|\b(?:utang|hutang|tagihan)\b.*\b(?:lunas|dilunasi|dibayar|terbayar|diselesaikan|ditutup)\b/;
const DEBT_PAYMENT_INTENT = /\b(?:pelunasan|melunasi|melunaskan|lunas|dilunasi|menyelesaikan|diselesaikan|selesaikan|menyicil|mencicil|mengangsur|angsuran)\b/;

function toAmount(digits: string, unit?: string) {
  const thousands = /^\d{1,3}(\.\d{3})+$/.test(digits);
  const number = Number(thousands ? digits.replaceAll(".", "") : digits.replace(",", "."));
  const lower = unit?.toLowerCase();
  const multiplier = lower === "juta" || lower === "jt" ? 1_000_000 : lower ? 1_000 : 1;
  const amount = Math.round(number * multiplier);
  return amount > 0 && amount <= MAX_AMOUNT ? amount : null;
}

export function parseAmount(text: string) {
  const [match] = text.matchAll(AMOUNT);
  return match ? toAmount(match[1], match[2]) : null;
}

function typeOf(text: string) {
  if (DEBT_PAYMENT.test(text) || DEBT_PAYMENT_INTENT.test(text)) return "debtPayment";
  if (DEBT.test(text)) return "debt";
  const spending = SPENDING.test(text);
  if (spending === INCOME.test(text)) return null;
  return spending ? "spending" : "income";
}

/** Membaca kalimat seperti "dapet 350 ribu, belanja telur 80 ribu". */
export function parseEntry(entry: string): { income: number; spending: number; debt: number } | { error: string } {
  const text = entry.toLowerCase();
  const totals = { income: 0, spending: 0, debt: 0 };
  let previousEnd = 0;
  for (const match of text.matchAll(AMOUNT)) {
    const amount = toAmount(match[1], match[2]);
    if (!amount) continue;
    const end = match.index + match[0].length;
    const type = typeOf(text.slice(previousEnd, end)) ?? typeOf(text);
    if (!type) return { error: "Sebutkan “pemasukan”, “belanja”, atau “utang” di dekat nominal supaya catatannya tepat." };
    if (type === "debtPayment") totals.debt -= amount;
    else totals[type] += amount;
    previousEnd = end;
  }
  if (!totals.income && !totals.spending && !totals.debt) return { error: "Nominal belum terbaca. Coba tulis, misalnya “350 ribu”." };
  return totals;
}

export function getDailyHealth(income: number, spending: number, debt = 0) {
  const obligation = spending + debt;
  const ratio = income > 0 ? (obligation / income) * 100 : obligation > 0 ? Infinity : 0;
  if (income === 0 && obligation === 0) return { label: "Belum ada data", tone: "neutral", ratio };
  if (ratio <= 60) return { label: "Sehat", tone: "healthy", ratio };
  if (ratio <= 80) return { label: "Perlu perhatian", tone: "attention", ratio };
  return { label: "Bahaya", tone: "danger", ratio };
}

/** Jumlah hari berturut-turut yang ada catatannya. Hari ini yang masih kosong tidak memutus rentetan. */
export function getStreak(records: Records, today: string) {
  const filled = (key: string) => {
    const r = records[key];
    return !!r && (r.income > 0 || r.spending > 0 || r.debt > 0 || r.closed);
  };
  let streak = filled(today) ? 1 : 0;
  for (let i = 1; filled(daysBefore(today, i)); i++) streak++;
  return streak;
}

export function applyChange(record: DailyRecord, change: Change): DailyRecord {
  if (change.type === "reset") return EMPTY_RECORD;
  if (change.type === "close") return { ...record, closed: true };
  if (change.type === "reopen") return { ...record, closed: false };
  if (record.closed) return record; // hari sudah ditutup: catatan baru ditolak
  return { ...record, income: record.income + change.income, spending: record.spending + change.spending, debt: record.debt + change.debt };
}

export function isValidChange(change: Change) {
  if (change?.type === "close" || change?.type === "reopen" || change?.type === "reset") return true;
  const valid = (n: number) => Number.isSafeInteger(n) && n >= 0 && n <= MAX_AMOUNT;
  return change?.type === "add"
    && valid(change.income)
    && valid(change.spending)
    && Number.isSafeInteger(change.debt)
    && change.debt >= -MAX_AMOUNT
    && change.debt <= MAX_AMOUNT
    && (change.income > 0 || change.spending > 0 || change.debt !== 0);
}

export const PERIODS = [
  { id: "day", label: "1 Hari", days: 1 },
  { id: "week", label: "1 Minggu", days: 7 },
  { id: "month", label: "1 Bulan", days: 30 },
  { id: "year", label: "1 Tahun", days: 365 },
  { id: "all", label: "Semua", days: null },
] as const;

export type PeriodId = (typeof PERIODS)[number]["id"];
export type Point = { date: string; income: number; spending: number; debt: number };

export function sumRows(rows: { income: number; spending: number; debt?: number }[]) {
  return rows.reduce<{ income: number; spending: number; debt: number }>(
    (total, row) => ({ income: total.income + row.income, spending: total.spending + row.spending, debt: total.debt + (row.debt ?? 0) }),
    { income: 0, spending: 0, debt: 0 },
  );
}

/** Persentase dari uang masuk (kotor). null kalau belum ada uang masuk. */
export function getMargin({ income, spending, debt = 0 }: { income: number; spending: number; debt?: number }) {
  return income > 0 ? ((income - spending - debt) / income) * 100 : null;
}

export function getPeriod(records: Records, today: string, id: PeriodId) {
  const days = PERIODS.find((p) => p.id === id)?.days ?? null;
  const filled = Object.entries(records)
    .filter(([date, r]) => date <= today && (r.income > 0 || r.spending > 0 || r.debt > 0 || r.closed))
    .map(([date, r]) => ({ date, ...r }))
    .sort((a, b) => a.date.localeCompare(b.date));
  const start = days ? daysBefore(today, days - 1) : (filled[0]?.date ?? today);
  const rows = filled.filter((r) => r.date >= start);
  const previous = days
    ? sumRows(filled.filter((r) => r.date >= daysBefore(today, days * 2 - 1) && r.date < start))
    : null;

  // Rentang panjang digabung per bulan supaya grafik tetap terbaca.
  const monthly = id === "year" || (id === "all" && start < daysBefore(today, 30));
  const buckets = new Map<string, Point>();
  for (let date = today; date >= start; date = daysBefore(date, 1)) {
    const key = monthly ? date.slice(0, 7) : date;
    const bucket = buckets.get(key) ?? { date: monthly ? `${key}-01` : key, income: 0, spending: 0, debt: 0 };
    bucket.income += records[date]?.income ?? 0;
    bucket.spending += records[date]?.spending ?? 0;
    bucket.debt += records[date]?.debt ?? 0;
    buckets.set(key, bucket);
  }

  return { rows, points: [...buckets.values()].reverse(), monthly, total: sumRows(rows), previous };
}