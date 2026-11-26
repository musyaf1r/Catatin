import { formatRupiah, getMargin } from "@/lib/record";

const percent = (value: number) => `${value.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`;

/** Lingkaran: uang masuk (kotor) = 100%, dibagi menjadi belanja stok dan sisa bersih. */
export default function Donut({ income, spending }: { income: number; spending: number }) {
  const margin = getMargin({ income, spending });
  const net = income - spending;
  const empty = income === 0 && spending === 0;
  const spendingShare = empty ? 0 : margin === null ? 100 : Math.min(100 - margin, 100);
  const netShare = empty ? 0 : 100 - spendingShare;
  const center = empty ? "–" : margin === null ? "Rugi" : percent(margin);

  return (
    <div className="donut-wrap">
      <svg className="donut" viewBox="0 0 120 120" role="img" aria-label={`Belanja stok ${percent(spendingShare)}, bersih ${percent(netShare)} dari uang masuk`}>
        <circle className="donut-track" cx="60" cy="60" r="46" />
        {!empty && (
          <g transform="rotate(-90 60 60)">
            <circle className="donut-spending" cx="60" cy="60" r="46" pathLength="100" strokeDasharray={`${spendingShare} 100`} />
            {netShare > 0 && <circle className="donut-net" cx="60" cy="60" r="46" pathLength="100" strokeDasharray={`${netShare} 100`} strokeDashoffset={-spendingShare} />}
          </g>
        )}
        <text className="donut-value" x="60" y="62" textAnchor="middle">{center}</text>
        <text className="donut-label" x="60" y="76" textAnchor="middle">bersih</text>
      </svg>
      <table className="legend">
        <tbody>
          <tr><th scope="row"><i className="key gross" />Kotor (uang masuk)</th><td>{income > 0 ? "100%" : "–"}</td><td>{formatRupiah(income)}</td></tr>
          <tr><th scope="row"><i className="key spend" />Belanja stok</th><td>{margin === null ? "–" : percent(100 - margin)}</td><td>{formatRupiah(spending)}</td></tr>
          <tr><th scope="row"><i className="key net" />{net < 0 ? "Rugi" : "Bersih"}</th><td>{margin === null ? "–" : percent(margin)}</td><td>{formatRupiah(net)}</td></tr>
        </tbody>
      </table>
    </div>
  );
}