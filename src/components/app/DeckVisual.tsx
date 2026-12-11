import { useState } from "react";
import type { ChartSpec, DeckSlide } from "@/lib/decks/types";
import { DeckDiagram } from "./DeckDiagram";
export function DeckChart({ chart }: { chart: ChartSpec }) {
  const [core, setCore] = useState(45);
  const data = chart.interactive
    ? [
        { label: "Core ETFs", value: core },
        { label: "Satellites", value: 90 - core },
        { label: "Cash", value: 10 },
      ]
    : chart.data;
  const maximum = Math.max(1, ...data.flatMap((d) => [d.value, d.second ?? 0]));
  const colors = ["var(--tone-emerald)", "var(--tone-sky)", "var(--tone-amber)"];
  const line = (second = false) =>
    data
      .map(
        (d, i) =>
          `${50 + (i * 490) / Math.max(1, data.length - 1)},${185 - ((second ? (d.second ?? 0) : d.value) / maximum) * 145}`,
      )
      .join(" ");
  return (
    <figure className="mt-5 rounded-2xl border bg-card p-4">
      <figcaption className="text-xs font-semibold text-muted-foreground">{chart.label}</figcaption>
      {chart.type === "donut" ? (
        <div className="mt-4 grid items-center gap-5 sm:grid-cols-2">
          <svg
            viewBox="0 0 200 200"
            className="mx-auto h-48 w-48"
            role="img"
            aria-label={data.map((d) => `${d.label} ${d.value}%`).join(", ")}
          >
            {data.map((d, i) => {
              const preceding = data.slice(0, i).reduce((sum, s) => sum + s.value, 0);
              return (
                <circle
                  key={d.label}
                  cx="100"
                  cy="100"
                  r="70"
                  fill="none"
                  stroke={colors[i]}
                  strokeWidth="27"
                  pathLength="100"
                  strokeDasharray={`${d.value} ${100 - d.value}`}
                  strokeDashoffset={-preceding}
                  transform="rotate(-90 100 100)"
                />
              );
            })}
            <text
              x="100"
              y="96"
              textAnchor="middle"
              fill="var(--foreground)"
              fontSize="24"
              fontFamily="var(--font-mono)"
            >
              {core}%
            </text>
            <text x="100" y="118" textAnchor="middle" fill="var(--muted-foreground)" fontSize="12">
              Core ETFs
            </text>
          </svg>
          <div className="space-y-3">
            {data.map((d, i) => (
              <p key={d.label} className="flex justify-between gap-3 text-sm">
                <span style={{ color: colors[i] }}>{d.label}</span>
                <span className="font-mono tabular-nums">{d.value}%</span>
              </p>
            ))}
            {chart.interactive ? (
              <label className="block text-sm font-semibold">
                Core allocation
                <input
                  aria-label="Core allocation"
                  type="range"
                  min="0"
                  max="90"
                  value={core}
                  onChange={(e) => setCore(Number(e.target.value))}
                  className="mt-3 w-full accent-primary"
                />
                <output className="mt-1 block text-xs">
                  {core >= 40 ? "40% teaching target met" : "Below the gentle 40% teaching target"}
                </output>
              </label>
            ) : null}
          </div>
        </div>
      ) : chart.type === "bars" ? (
        <div className="mt-4 space-y-4">
          {chart.series ? (
            <div className="flex flex-wrap gap-4 text-[10px]">
              <span className="text-tone-emerald">{chart.series[0]}</span>
              <span className="text-tone-sky">{chart.series[1]}</span>
            </div>
          ) : null}
          {data.map((d, i) => (
            <div key={d.label}>
              <p className="mb-1 text-xs font-semibold">{d.label}</p>
              {[d.value, ...(d.second === undefined ? [] : [d.second])].map((value, j) => (
                <div
                  key={j}
                  className="mt-1 grid grid-cols-[minmax(0,1fr)_5rem] items-center gap-3"
                >
                  <div className="h-6 overflow-hidden rounded-lg bg-muted">
                    <div
                      className="h-full min-w-1 rounded-lg"
                      style={{
                        width: `${(value / maximum) * 100}%`,
                        background: chart.series ? colors[j] : colors[i % colors.length],
                      }}
                    />
                  </div>
                  <span className="text-right font-mono text-xs tabular-nums">
                    {value.toLocaleString("en-AU")} {chart.unit}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <>
          <svg
            viewBox="0 0 600 225"
            role="img"
            aria-label={chart.label}
            className="mt-4 w-full font-mono text-xs"
          >
            {[0, 0.5, 1].map((f) => (
              <g key={f}>
                <path d={`M50 ${185 - f * 145}h490`} stroke="var(--border)" />
                <text
                  x="44"
                  y={189 - f * 145}
                  textAnchor="end"
                  fill="var(--muted-foreground)"
                  fontSize="10"
                >
                  {Math.round(maximum * f).toLocaleString("en-AU")}
                </text>
              </g>
            ))}
            <polyline points={line()} fill="none" stroke="var(--tone-emerald)" strokeWidth="3" />
            {chart.series ? (
              <polyline
                points={line(true)}
                fill="none"
                stroke="var(--tone-amber)"
                strokeWidth="3"
              />
            ) : null}
            {data.map((d, i) => (
              <text
                key={d.label}
                x={50 + (i * 490) / Math.max(1, data.length - 1)}
                y="212"
                textAnchor="middle"
                fill="var(--muted-foreground)"
                fontSize="10"
              >
                {d.label}
              </text>
            ))}
          </svg>
          <div className="mt-2 flex flex-wrap gap-4 text-xs">
            <span className="text-tone-emerald">{chart.series?.[0] ?? chart.unit}</span>
            {chart.series ? <span className="text-tone-amber">{chart.series[1]}</span> : null}
          </div>
          <details className="mt-3 text-xs text-muted-foreground">
            <summary className="cursor-pointer">View chart values</summary>
            <ul className="mt-2 space-y-1 font-mono">
              {data.map((d) => (
                <li key={d.label}>
                  {d.label}: {d.value.toLocaleString("en-AU")} {chart.unit}
                  {d.second === undefined
                    ? ""
                    : ` / ${d.second.toLocaleString("en-AU")} ${chart.unit}`}
                </li>
              ))}
            </ul>
          </details>
        </>
      )}
    </figure>
  );
}
export function DeckVisual({ slide }: { slide: DeckSlide }) {
  return (
    <>
      {slide.tiles ? (
        <div
          className={`mt-5 grid gap-3 ${slide.layout === "summary" || slide.layout === "outcomes" ? "sm:grid-cols-3" : slide.layout === "flow" ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}
        >
          {slide.tiles.map((tile, i) => (
            <div
              key={`${tile.label}:${tile.value}`}
              className={`rounded-2xl border p-4 ${slide.layout === "trap" ? (i === 0 ? "border-home-coral/30 bg-home-coral-soft" : "border-tone-emerald/30 bg-tone-emerald-soft") : "bg-card"}`}
            >
              <p
                className={`text-[10px] font-bold uppercase tracking-widest ${slide.layout === "trap" && i === 0 ? "text-home-coral" : "text-deck-ink"}`}
              >
                {tile.label}
              </p>
              <p
                className={`mt-2 text-base font-bold leading-snug ${/[0-9%$βσ]|ASX:|AUD|MER|NAV/.test(tile.value) ? "font-mono tabular-nums" : ""}`}
              >
                {tile.value}
              </p>
              {tile.detail ? (
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{tile.detail}</p>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
      {slide.chart ? <DeckChart key={slide.title} chart={slide.chart} /> : null}
      {slide.diagram ? <DeckDiagram kind={slide.diagram} /> : null}
      {slide.table ? (
        <div className="mt-5 overflow-x-auto rounded-2xl border bg-card p-3">
          <table className="w-full text-left text-xs">
            <caption className="mb-3 text-left text-muted-foreground">
              {slide.table.caption}
            </caption>
            <thead>
              <tr>
                {slide.table.columns.map((column) => (
                  <th key={column} className="border-b p-2">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slide.table.rows.map((row) => (
                <tr key={row.join(":")}>
                  {row.map((value, i) => (
                    <td key={i} className="border-b p-2 font-mono tabular-nums">
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {slide.sources ? (
        <div className="mt-4 flex flex-wrap gap-3 text-[10px]">
          {slide.sources.map((source) => (
            /(?:asx\.com|finance\.yahoo|news\.)/i.test(source.url) ? <span key={source.url} className="font-semibold text-deck-ink">{source.label} · external reading disabled</span> : <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-deck-ink underline underline-offset-4">{source.label} ↗</a>
          ))}
        </div>
      ) : null}
      {slide.visual ? (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(slide.visual === "ownership"
            ? ["Business", "Part-owner", "Evidence", "Uncertainty"]
            : ["Observe", "Compare", "Explain", "Review"]
          ).map((label, i) => (
            <div key={label} className="rounded-xl border bg-card p-3 text-center">
              <span className="font-mono text-deck-ink">0{i + 1}</span>
              <p className="mt-1 text-xs">{label}</p>
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
}
