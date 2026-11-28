import { formatRupiah, getMargin } from "@/lib/record";

const percent = (value: number) => `${value.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`;

/** Lingkaran: uang masuk (kotor) = 100%, dibagi menjadi belanja, utang, dan sisa bersih. */
export default function Donut({ income, spending, debt }: { income: number; spending: number; debt: number }) {
  const margin = getMargin({ income, spending, debt });
  const net = income - spending - debt;
  const empty = income === 0 && spending === 0 && debt === 0;
  const spendingShare = empty || margin === null ? (empty ? 0 : 100) : Math.min((spending / income) * 100, 100);
  const debtShare = empty || margin === null ? 0 : Math.min((debt / income) * 100, 100);
  const netShare = empty ? 0 : Math.max(margin ?? 0, 0);
  const center = empty ? "–" : margin === null ? "Rugi" : percent(margin);

  return (
    <div className="mb-3 grid justify-items-center gap-3.5">
      <svg className="w-[min(220px,100%)]" viewBox="0 0 120 120" role="img" aria-label={`Belanja stok ${percent(spendingShare)}, utang ${percent(debtShare)}, bersih ${percent(netShare)} dari uang masuk`}>
        <circle className="fill-none stroke-app-line stroke-[18]" cx="60" cy="60" r="46" />
        {!empty && (
          <g transform="rotate(-90 60 60)">
            {spendingShare > 0 && <circle className="fill-none stroke-app-warning stroke-[18]" cx="60" cy="60" r="46" pathLength="100" strokeDasharray={`${spendingShare} 100`} />}
            {debtShare > 0 && <circle className="fill-none stroke-app-attention stroke-[18]" cx="60" cy="60" r="46" pathLength="100" strokeDasharray={`${debtShare} 100`} strokeDashoffset={-spendingShare} />}
            {netShare > 0 && <circle className="fill-none stroke-app-accent stroke-[18]" cx="60" cy="60" r="46" pathLength="100" strokeDasharray={`${netShare} 100`} strokeDashoffset={-(spendingShare + debtShare)} />}
          </g>
        )}
        <text className="fill-app-text text-[17px] font-bold" x="60" y="62" textAnchor="middle">{center}</text>
        <text className="fill-app-muted text-[9px]" x="60" y="76" textAnchor="middle">bersih</text>
      </svg>
      <table className="w-full border-collapse text-xs [&_td]:border-t [&_td]:border-app-line [&_td]:py-2 [&_td]:pl-2 [&_td]:text-right [&_td:last-child]:whitespace-nowrap [&_td:last-child]:font-bold [&_th]:border-t [&_th]:border-app-line [&_th]:py-2 [&_th]:text-left [&_th]:font-normal">
        <tbody>
          <tr><th scope="row"><i className="mr-1.5 inline-block size-2.5 rounded-[3px] bg-app-gross" />Kotor (uang masuk)</th><td>{income > 0 ? "100%" : "–"}</td><td>{formatRupiah(income)}</td></tr>
          <tr><th scope="row"><i className="mr-1.5 inline-block size-2.5 rounded-[3px] bg-app-warning" />Belanja stok</th><td>{income > 0 ? percent((spending / income) * 100) : "–"}</td><td>{formatRupiah(spending)}</td></tr>
          <tr><th scope="row"><i className="mr-1.5 inline-block size-2.5 rounded-[3px] bg-app-attention" />Utang</th><td>{income > 0 ? percent((debt / income) * 100) : "–"}</td><td>{formatRupiah(debt)}</td></tr>
          <tr><th scope="row"><i className="mr-1.5 inline-block size-2.5 rounded-[3px] bg-app-accent" />{net < 0 ? "Rugi" : "Bersih"}</th><td>{margin === null ? "–" : percent(margin)}</td><td>{formatRupiah(net)}</td></tr>
        </tbody>
      </table>
    </div>
  );
}