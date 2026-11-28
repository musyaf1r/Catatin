"use client";

import { useState } from "react";
import { formatRupiah, type Point } from "@/lib/record";

const WIDTH = 900;
const HEIGHT = 360;
const LEFT = 78;
const RIGHT = 872;
const TOP = 16;
const BOTTOM = 318;

const short = new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 });

function formatDate(date: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("id-ID", options).format(new Date(`${date}T12:00:00`));
}

export default function Chart({ points, monthly }: { points: Point[]; monthly: boolean }) {
  const [active, setActive] = useState(points.length - 1);
  const index = Math.min(active, points.length - 1);
  const single = points.length === 1;
  const peak = Math.max(...points.flatMap((p) => [p.income, p.spending, p.debt]), 100_000) * 1.2;
  const unit = 10 ** Math.floor(Math.log10(peak));
  const max = Math.ceil((peak / unit) * 2) * (unit / 2); // bulatkan ke atas agar label sumbu rapi
  const step = (RIGHT - LEFT) / Math.max(points.length - 1, 1);
  const x = (i: number) => (single ? (LEFT + RIGHT) / 2 : LEFT + i * step);
  const y = (value: number) => BOTTOM - (value / max) * (BOTTOM - TOP);
  const path = (key: "income" | "spending" | "debt") =>
    points
      .map((p, i) => {
        if (i === 0) return `M${x(0)},${y(p[key])}`;
        const mid = (x(i - 1) + x(i)) / 2;
        return `C${mid},${y(points[i - 1][key])} ${mid},${y(p[key])} ${x(i)},${y(p[key])}`;
      })
      .join(" ");
  const labelEvery = Math.ceil(points.length / 10);
  const label: Intl.DateTimeFormatOptions = monthly
    ? { month: "short", year: "2-digit" }
    : points.length <= 7 ? { weekday: "short", day: "numeric" } : { day: "numeric", month: "short" };

  const point = points[index];
  const tipX = x(index) > (LEFT + RIGHT) / 2 ? x(index) - 246 : x(index) + 16;

  return (
    <div className="[direction:rtl] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <svg className="block w-full min-w-[640px] [direction:ltr]" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="group" aria-label="Grafik uang masuk, belanja stok, dan utang">
        <defs>
          <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--app-chart-gradient)" stopOpacity="0.4" />
            <stop offset="1" stopColor="var(--app-chart-gradient)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <text key={t} className="text-xs fill-app-muted" x={LEFT - 18} y={y(max * t) + 4} textAnchor="end">{short.format(max * t)}</text>
        ))}
        {points.map((p, i) => (
          <g key={p.date}>
            <line className="stroke-app-line" x1={x(i)} x2={x(i)} y1={TOP} y2={BOTTOM} />
            {(points.length - 1 - i) % labelEvery === 0 && (
              <text className="text-xs fill-app-text" x={x(i)} y={HEIGHT - 12} textAnchor="middle">{formatDate(p.date, label)}</text>
            )}
          </g>
        ))}
        {single ? (
          <>
            <rect className="fill-app-accent" x={x(0) - 100} y={y(point.income)} width="60" height={BOTTOM - y(point.income)} rx="6" />
            <rect className="fill-app-warning" x={x(0) - 30} y={y(point.spending)} width="60" height={BOTTOM - y(point.spending)} rx="6" />
            <rect className="fill-app-attention" x={x(0) + 40} y={y(point.debt)} width="60" height={BOTTOM - y(point.debt)} rx="6" />
          </>
        ) : (
          <>
            <path d={`${path("income")} L${RIGHT},${BOTTOM} L${LEFT},${BOTTOM} Z`} fill="url(#area)" />
            <path className="fill-none stroke-app-accent stroke-[1.5]" d={path("income")} />
            <path className="fill-none stroke-app-warning stroke-[1.5] [stroke-dasharray:5_4]" d={path("spending")} />
            <path className="fill-none stroke-app-attention stroke-[1.5] [stroke-dasharray:2_5]" d={path("debt")} />
            <circle className="fill-app-accent stroke-app-surface stroke-[3]" cx={x(index)} cy={y(point.income)} r="6" />
            <circle className="fill-app-warning stroke-app-surface stroke-[3]" cx={x(index)} cy={y(point.spending)} r="5" />
            <circle className="fill-app-attention stroke-app-surface stroke-[3]" cx={x(index)} cy={y(point.debt)} r="5" />
          </>
        )}
        <g transform={`translate(${tipX},${TOP + 4})`}>
          <rect className="fill-app-bg stroke-app-line [filter:drop-shadow(0_6px_12px_var(--app-shadow))]" width="230" height="126" rx="10" />
          <text className="text-xs fill-app-text font-bold" x="14" y="23">
            {formatDate(point.date, monthly ? { month: "long", year: "numeric" } : { day: "numeric", month: "long", year: "numeric" })}
          </text>
          {([["Masuk", point.income, "income"], ["Belanja", point.spending, "spending"], ["Utang", point.debt, "debt"], ["Bersih", point.income - point.spending - point.debt, ""]] as const).map(([name, value, tone], row) => (
            <g key={name}>
              <text className="text-xs fill-app-muted" x="14" y={47 + row * 22}>{name}</text>
              <text className={`text-xs font-bold ${tone === "income" ? "fill-app-accent" : tone === "spending" ? "fill-app-warning" : tone === "debt" ? "fill-app-attention" : "fill-app-text"}`} x="216" y={47 + row * 22} textAnchor="end">{formatRupiah(value)}</text>
            </g>
          ))}
        </g>
        {points.map((p, i) => (
          <rect
            key={p.date}
            className="cursor-pointer fill-transparent"
            x={single ? LEFT : x(i) - step / 2}
            y={TOP}
            width={single ? RIGHT - LEFT : step}
            height={BOTTOM - TOP}
            tabIndex={0}
            aria-label={`${p.date}: masuk ${formatRupiah(p.income)}, belanja ${formatRupiah(p.spending)}, utang ${formatRupiah(p.debt)}`}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
          />
        ))}
      </svg>
    </div>
  );
}