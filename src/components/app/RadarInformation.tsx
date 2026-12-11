import { useId, useRef, useState } from "react";
import {
  BriefcaseBusiness,
  Check,
  Eye,
  GitCompareArrows,
  Plus,
  Newspaper,
  ExternalLink,
  ScanLine,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet as Dialog,
  SheetContent as DialogContent,
  SheetHeader as DialogHeader,
  SheetTitle as DialogTitle,
  SheetDescription as DialogDescription,
} from "@/components/ui/sheet";
import { money, sessionLabel } from "@/lib/demo-market";
import { quadrantIndex, QUADRANT_STYLE, viewHistory } from "@/lib/radar-view-data";
import type { RadarPoint } from "@/lib/demo-radar";
import type { WatchlistFeedItem } from "@/lib/watchlist-feed";
import type { FeedSource } from "@/lib/portfolio";
import { radarNarrative, guardrailPreview } from "@/lib/conviction-radar";
import { WATCHLIST_ITEMS } from "@/lib/watchlist-data";
import { viewQuote } from "@/lib/radar-view-data";
import { CompanyEvidence } from "./CompanyEvidence";
import { WatchlistChart } from "./WatchlistChart";

type Props = {
  point: RadarPoint | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  held: boolean;
  saved: boolean;
  tradable: boolean;
  ready: boolean;
  currentSession: boolean;
  source: FeedSource;
  closeDate: string;
  quote?: WatchlistFeedItem | undefined;
  holdingValues?: Record<string, number> | undefined;
  cash: number;
  sinceBuy: number | undefined;
  onWatchlist: () => void;
  onTrade: () => void;
  onRotation: () => void;
  initialSection: "review" | "news";
  comparisonPoints: RadarPoint[];
  quoteFor?: ((code: string) => WatchlistFeedItem | undefined) | undefined;
};
const percent = (n: number) => `${n > 0 ? "+" : ""}${n.toFixed(2)}%`;

export function RadarInformation(props: Props) {
  const [comparing, setComparing] = useState(false);
  const [comparisonCode, setComparisonCode] = useState("");
  const comparisonId = useId();
  const newsRef = useRef<HTMLDivElement>(null);
  const rotationRequested = useRef(false);
  function focusNews() {
    newsRef.current?.focus({ preventScroll: true });
    newsRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
  }
  const { point: p } = props;
  if (!p) return null;
  const index = quadrantIndex(p);
  const q = QUADRANT_STYLE[index];
  if (!q) return null;
  const instrument = WATCHLIST_ITEMS.find((item) => item.code === p.code);
  const financials = props.quote?.financials;
  const cap =
    props.source === "sample"
      ? (viewQuote(p.code, p.day)?.sampleCapBn ?? 0) * 1e9
      : financials?.marketCap;
  const preview = props.holdingValues
    ? guardrailPreview(p.code, instrument?.etf ?? false, props.holdingValues, props.cash)
    : undefined;
  const newsQuery = encodeURIComponent(`"${p.name}" ASX ${p.code}`);
  const alternatives = props.comparisonPoints.filter((point) => point.code !== p.code && point.price > 0);
  const comparison = alternatives.find((point) => point.code === comparisonCode) ?? alternatives[0];
  const charted = comparing ? comparison : undefined;
  const chartedQuote = charted ? props.quoteFor?.(charted.code) : undefined;
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent
        onOpenAutoFocus={(event) => {
          if (props.initialSection === "news") { event.preventDefault(); focusNews(); }
        }}
        onCloseAutoFocus={(event) => {
          if (rotationRequested.current) { event.preventDefault(); rotationRequested.current = false; props.onRotation(); }
        }}
        className={`radar-${q.key} radar-information flex h-dvh w-full flex-col gap-5 overflow-y-auto p-5 sm:w-[540px] sm:max-w-[540px] sm:p-6`}
      >
        <DialogHeader className="text-left pr-6">
          <p className="text-xs font-bold uppercase text-muted-foreground">
            Pre-purchase review · virtual money only
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <DialogTitle className="text-3xl font-bold">{p.code}</DialogTitle>
            <span className="rounded border px-2 py-1 text-xs font-semibold">
              {instrument?.core
                ? "CORE ETF"
                : instrument?.etf
                  ? "SATELLITE ETF"
                  : "CLASSROOM COMPANY"}
            </span>
            {props.held ? (
              <span className="flex items-center gap-1 text-xs text-primary">
                <BriefcaseBusiness className="size-3" />
                Held
              </span>
            ) : props.saved ? (
              <span className="flex items-center gap-1 text-xs text-primary">
                <Eye className="size-3" />
                Watched
              </span>
            ) : null}
          </div>
          <DialogDescription>
            {p.name} · {p.sector}
          </DialogDescription>
          <p className="quadrant-ink pt-2 font-bold">
            {String(index + 1).padStart(2, "0")} · {q.name}
          </p>
          <p className="text-xs text-muted-foreground">
            {props.source === "sample"
              ? "Fictional close"
              : `${props.source.toUpperCase()} end-of-day close`}{" "}
            · {props.closeDate}
          </p>
        </DialogHeader>
        <div className="grid grid-cols-3 gap-2 border-y py-4" role="group" aria-label="Ticker actions">
          <Button
            variant="outline"
            className="h-auto min-h-12 whitespace-normal px-2 text-xs"
            disabled={!props.ready || !props.tradable}
            onClick={props.onWatchlist}
            title={props.saved ? "Remove from watchlist" : "Add to watchlist"}
            aria-label={props.saved ? "In Watchlist — remove from watchlist" : "Add to Watchlist"}
          >
            {props.saved ? <Check className="shrink-0" /> : <Plus className="shrink-0" />}
            {props.saved ? "In Watchlist" : "Add to Watchlist"}
          </Button>
          <Button
            className="h-auto min-h-12 whitespace-normal px-2 text-xs"
            disabled={!props.ready || !props.tradable || !props.currentSession}
            onClick={props.onTrade}
          >
            <Plus className="shrink-0" />
            Add to Portfolio
          </Button>
          <Button
            variant="outline"
            className="h-auto min-h-12 whitespace-normal px-2 text-xs"
            disabled={p.price <= 0 || !comparison}
            aria-pressed={comparing}
            onClick={() => setComparing((value) => !value)}
          >
            <GitCompareArrows className="shrink-0" />
            Compare
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Ticker investigation shortcuts">
          <Button variant="outline" className="h-auto min-h-11 whitespace-normal text-xs" onClick={() => { rotationRequested.current = true; props.onOpenChange(false); }}><ScanLine className="shrink-0" />Rotation Lens</Button>
          <Button variant="outline" className="h-auto min-h-11 whitespace-normal text-xs" onClick={focusNews}><Newspaper className="shrink-0" />Company News</Button>
        </div>
        {!props.tradable ? (
          <p className="text-xs text-muted-foreground">
            Observation-only example. This ticker is not available for practice orders or watchlist additions.
          </p>
        ) : !props.currentSession ? (
          <p className="text-xs text-muted-foreground">
            Return to the portfolio session to open a practice order; replay prices cannot be used.
          </p>
        ) : null}
        {comparing && comparison ? (
          <section className="space-y-3 border-b pb-4" aria-label="Ticker comparison">
            <h3 className="font-bold">{p.code} vs {comparison.code}</h3>
            <label htmlFor={comparisonId} className="block text-sm font-semibold">Compare with</label>
            <select
              id={comparisonId}
              value={comparison.code}
              onChange={(event) => setComparisonCode(event.target.value)}
              className="h-10 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm"
            >
              {alternatives.map((point) => (
                <option key={point.code} value={point.code}>{point.code} · {point.name}</option>
              ))}
            </select>
            <table className="w-full table-fixed text-left text-xs">
              <caption className="mb-3 text-left text-muted-foreground">
                {props.source === "sample" ? "Fictional" : props.source.toUpperCase()} end-of-day observations · {props.closeDate}
              </caption>
              <thead className="border-b">
                <tr><th className="py-2">Measure</th><th className="p-2">{p.code}</th><th className="p-2">{comparison.code}</th></tr>
              </thead>
              <tbody>
                {[
                  ["Closing price", money(p.price), money(comparison.price)],
                  ["Daily movement", percent(p.change), percent(comparison.change)],
                  ["Shares traded", p.shares.toLocaleString("en-AU"), comparison.shares.toLocaleString("en-AU")],
                  ["Relative volume", `${p.volume.toFixed(2)}×`, `${comparison.volume.toFixed(2)}×`],
                  ["Sector", p.sector, comparison.sector],
                  ["Momentum", q.name, QUADRANT_STYLE[quadrantIndex(comparison)]?.name ?? "Unavailable"],
                ].map(([label, left, right]) => (
                  <tr key={label} className="border-b align-top">
                    <th className="break-words py-2 font-medium text-muted-foreground">{label}</th>
                    <td className="break-words p-2 font-semibold">{left}</td>
                    <td className="break-words p-2 font-semibold">{right}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-xs text-muted-foreground">Price and volume describe activity, not which company to buy.</p>
          </section>
        ) : null}
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-y py-4 sm:grid-cols-4">
          {[
            ["Closing price", p.price > 0 ? money(p.price) : "Basket average"],
            ["Daily change", percent(p.change)],
            ["Relative volume", `${p.volume.toFixed(2)}×`],
            ["Shares traded", p.shares.toLocaleString("en-AU")],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-1 break-words text-lg font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <section className="space-y-2">
          <h3 className="font-bold">Across the timeframes</h3>
          <p className="text-sm leading-relaxed">
            {radarNarrative(p, props.source !== "sample", props.quote)}
          </p>
          <h3 className="pt-2 font-bold">Why this quadrant?</h3>
          <p className="text-sm">
            {p.code} {p.change === 0 ? "was unchanged" : p.change > 0 ? "rose" : "fell"}{" "}
            {percent(p.change)} with {p.volume.toFixed(2)}× its usual trading volume.{" "}
            {q.description}.
          </p>
          <p className="text-sm text-muted-foreground">
            Usual volume: {Math.round(p.averageShares).toLocaleString("en-AU")} shares
            {props.source !== "sample" && !props.quote?.averageVolumeShares
              ? " (estimated from supplied relative volume)"
              : ""}
            , averaged over the prior 20 {props.source === "sample" ? "sample " : ""}closes. Above
            1× is busier than usual; below 1× is quieter.
          </p>
        </section>
        <dl className="grid grid-cols-2 gap-4 border-y py-4 text-sm">
          {[
            ["Sector · classroom classification", p.sector],
            [
              props.source === "sample" ? "Fictional market cap" : "Market cap",
              cap ? money(cap) : "Not supplied",
            ],
            [
              props.source === "sample" ? "Sample P/E" : "P/E ratio",
              props.source === "sample"
                ? (instrument?.pe?.toFixed(1) ?? "Not supplied")
                : (financials?.trailingPE?.toFixed(1) ?? "Not supplied"),
            ],
            [
              props.source === "sample" ? "Sample dividend yield" : "Dividend yield",
              props.source === "sample"
                ? instrument?.dividendYield == null
                  ? "Not supplied"
                  : `${instrument.dividendYield.toFixed(2)}%`
                : financials?.dividendYield == null
                  ? "Not supplied"
                  : `${financials.dividendYield.toFixed(2)}%`,
            ],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-1 font-semibold">{value}</dd>
            </div>
          ))}
          {financials && props.source !== "sample" ? (
            <div className="col-span-2 text-xs text-muted-foreground">
              {financials.source} · as of {financials.asOf}
            </div>
          ) : null}
        </dl>
        <section className="space-y-2 border-l-2 border-primary bg-secondary p-3">
          <h3 className="font-bold">What if you added $1,000?</h3>
          {preview ? (
            <>
              <p className={`text-sm ${preview.capMet ? "text-primary" : "text-destructive"}`}>
                {instrument?.etf
                  ? "ETF · single-company cap does not apply"
                  : `${p.code}: ${preview.companyWeight.toFixed(1)}% after adding · ${preview.capMet ? "within" : "above"} 20% company cap`}
              </p>
              <p className="text-sm">
                Broad Core ETFs: {preview.coreWeight.toFixed(1)}% ·{" "}
                {preview.coreMet ? "40% target met" : "below gentle 40% target"}
              </p>
              <p
                className={`text-xs ${preview.cashMet ? "text-muted-foreground" : "text-destructive"}`}
              >
                {preview.cashMet
                  ? "Enough virtual cash for the hypothetical position."
                  : "Not enough virtual cash for this hypothetical position."}{" "}
                No order is placed; whole-unit pricing and queued orders are checked in the ticket.
              </p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Some holding prices are unavailable. Portfolio exposure cannot be calculated without
              substituting sample prices.
            </p>
          )}
        </section>
        {p.price > 0 ? (
          props.source !== "sample" && props.quote ? (
            <section className="border-y py-4">
              <h3 className="mb-3 font-bold">Connected closing-price history</h3>
              <WatchlistChart
                code={p.code}
                item={props.quote}
                compare={charted && chartedQuote ? { code: charted.code, item: chartedQuote } : undefined}
              />
              {charted && !chartedQuote ? (
                <p className="mt-2 text-xs text-muted-foreground">No connected price history was supplied for {charted.code}, so it is not drawn.</p>
              ) : null}
              <p className="mt-2 text-xs text-muted-foreground">
                Daily share-volume history was not supplied; no sample volume bars are substituted.
              </p>
            </section>
          ) : props.source === "sample" ? (
            <StockPriceChart key={p.code} point={p} compare={charted} />
          ) : null
        ) : null}
        <section className="radar-learning-note border-l-2 p-3">
          <h3 className="quadrant-ink font-bold">Pause & investigate</h3>
          <p className="mt-1 text-sm">{q.question}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Compare company disclosures, the sector and your portfolio concentration. Price and
            volume alone cannot prove sentiment or sector rotation.
          </p>
        </section>
        {props.sinceBuy === undefined ? null : (
          <p className="text-sm font-semibold">
            {percent(props.sinceBuy)} versus your average filled buy price · current portfolio
            session · excludes fees and realised returns
          </p>
        )}
        <div ref={newsRef} tabIndex={-1} role="region" aria-label={`${p.code} company news`} className="scroll-mt-4 rounded-lg focus-visible:outline-2 focus-visible:outline-ring">
        {props.source !== "sample" ? (
          <CompanyEvidence code={p.code} quote={props.quote} source={props.source} />
        ) : (
          <section className="space-y-3 border-t pt-4">
            <h3 className="flex items-center gap-2 font-bold">
              <Newspaper className="size-4 quadrant-ink" />
              News & company disclosures
            </h3>
            <p className="text-xs text-muted-foreground">
              No news feed is connected. These links search real, current sources; they do not
              explain or validate this fictional close.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <a
                  href={`https://news.google.com/search?q=${newsQuery}&hl=en-AU&gl=AU&ceid=AU%3Aen`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {p.code} related news
                  <ExternalLink />
                </a>
              </Button>
              <Button asChild variant="ghost">
                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(`site:asx.com.au ${p.code} ${p.name} announcements`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ASX announcements
                  <ExternalLink />
                </a>
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Check the publication date, source and company identity. A headline is not a reason to
              trade.
            </p>
          </section>
        )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function StockPriceChart({ point, compare }: { point: RadarPoint; compare?: RadarPoint | undefined }) {
  const gradientId = useId().replace(/:/g, "");
  const [hovered, setHovered] = useState<number | null>(null);
  const history = viewHistory(point, 30);
  if (history.length < 2) return null;
  const prices = history.map((h) => h.price);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const otherHistory = compare ? viewHistory(compare, 30) : [];
  const relative = otherHistory.length >= 2;
  const base = history[0]?.price || 1;
  const otherBase = otherHistory[0]?.price || 1;
  const own = (price: number) => (relative ? (price / base - 1) * 100 : price);
  const other = (price: number) => (price / otherBase - 1) * 100;
  const scaleValues = relative
    ? [...prices.map(own), ...otherHistory.map((h) => other(h.price))]
    : prices;
  const scaleLow = Math.min(...scaleValues);
  const scaleHigh = Math.max(...scaleValues);
  const padding = Math.max((scaleHigh - scaleLow) * 0.15, relative ? 0.2 : high * 0.001);
  const min = scaleLow - padding;
  const max = scaleHigh + padding;
  const maxVolume = Math.max(...history.map((h) => h.shares), 1);
  const x = (i: number) => 12 + (i * 506) / Math.max(history.length - 1, 1);
  const y = (price: number) => 202 - ((own(price) - min) / (max - min)) * 172;
  const yValue = (value: number) => 202 - ((value - min) / (max - min)) * 172;
  const otherX = (i: number) => 12 + (i * 506) / Math.max(otherHistory.length - 1, 1);
  const otherLine = relative
    ? `M${otherHistory.map((h, i) => `${otherX(i)} ${yValue(other(h.price))}`).join(" L")}`
    : "";
  const otherSelected = otherHistory[Math.min(hovered ?? otherHistory.length - 1, otherHistory.length - 1)];
  const selectedIndex = hovered ?? history.length - 1;
  const selected = history[selectedIndex] ?? point;
  const coordinates = history.map((h, i) => `${x(i)} ${y(h.price)}`);
  const line = `M${coordinates.join(" L")}`;
  const first = history[0];
  const periodChange = first && first.price > 0 ? (point.price / first.price - 1) * 100 : 0;
  const ticks = [0, 1, 2, 3, 4];
  const dateIndexes = [
    0,
    Math.round((history.length - 1) / 3),
    Math.round(((history.length - 1) * 2) / 3),
    history.length - 1,
  ];
  return (
    <section className="border-y py-4" aria-labelledby={`${gradientId}-title`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={`${gradientId}-title`} className="font-bold">
          30-day chart
        </h3>
        <span className="text-xs text-muted-foreground">Daily price · AUD</span>
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
        {[
          ["30D change", percent(periodChange)],
          ["30D high", money(high)],
          ["30D low", money(low)],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div
        className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs"
        aria-live="polite"
      >
        <span className="text-muted-foreground">{sessionLabel(selected.day)}</span>
        <span className="font-semibold tabular-nums">
          {money(selected.price)} · {selected.shares.toLocaleString("en-AU")} shares
          {relative && compare && otherSelected ? ` · ${compare.code} ${money(otherSelected.price)}` : ""}
        </span>
      </div>
      {relative && compare ? (
        <p className="mt-2 flex flex-wrap gap-4 text-xs font-semibold">
          <span className="flex items-center gap-1.5"><span className="w-5 border-t-[3px]" style={{ borderColor: "var(--chart-4)" }} />{point.code} {percent(own(point.price))}</span>
          <span className="flex items-center gap-1.5"><span className="w-5 border-t-2 border-dashed" style={{ borderColor: "var(--radar-pressure)" }} />{compare.code} {percent(other(compare.price))}</span>
          <span className="font-normal text-muted-foreground">% change since the first day shown</span>
        </p>
      ) : null}
      <svg
        viewBox="0 0 600 335"
        className="mt-2 w-full"
        role="img"
        aria-label={relative && compare ? `${point.code} and ${compare.code} 30-day sample percentage change comparison, with ${point.code} daily share volume` : `${point.code} 30-day sample price area chart and daily share volume`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-4)" stopOpacity="0.45" />
            <stop offset="100%" stopColor="var(--chart-4)" stopOpacity="0.03" />
          </linearGradient>
        </defs>
        {ticks.map((t) => {
          const value = min + ((max - min) * t) / 4;
          return (
            <g key={t}>
              <path d={`M12 ${yValue(value)}H530`} stroke="var(--border)" strokeDasharray="3 3" />
              <text x="540" y={yValue(value) + 4} fontSize="12" fill="var(--muted-foreground)">
                {relative ? `${value > 0 ? "+" : ""}${value.toFixed(1)}%` : value.toFixed(2)}
              </text>
            </g>
          );
        })}
        {dateIndexes.map((i) => (
          <path
            key={i}
            d={`M${x(i)} 30V202 M${x(i)} 255V315`}
            stroke="var(--border)"
            strokeDasharray="3 3"
          />
        ))}
        <path d={`${line} L${x(history.length - 1)} 202 L12 202 Z`} fill={`url(#${gradientId})`} />
        <path d={line} fill="none" stroke="var(--chart-4)" strokeWidth="3" strokeLinejoin="round" />
        {relative ? (
          <path d={otherLine} fill="none" stroke="var(--radar-pressure)" strokeWidth="2.5" strokeDasharray="6 4" strokeLinejoin="round" />
        ) : null}
        <path
          d="M530 30V202M12 202H530M12 315H530"
          stroke="var(--muted-foreground)"
          strokeOpacity="0.4"
        />
        {dateIndexes.map((i) => (
          <text
            key={i}
            x={x(i)}
            y="224"
            textAnchor={i === 0 ? "start" : i === history.length - 1 ? "end" : "middle"}
            fontSize="12"
            fill="var(--muted-foreground)"
          >
            {sessionLabel(history[i]?.day ?? point.day)
              .replace(/^[^,]+, /, "")
              .replace(/ 2026$/, "")}
          </text>
        ))}
        <text x="12" y="248" fontSize="13" fontWeight="700" fill="var(--foreground)">
          Volume
        </text>
        <text x="540" y="263" fontSize="12" fill="var(--muted-foreground)">
          {(maxVolume / 1000000).toFixed(1)}M
        </text>
        {history.map((h, i) => {
          const height = (h.shares / maxVolume) * 55;
          return (
            <rect
              key={h.day}
              x={x(i) - 5}
              y={315 - height}
              width="10"
              height={height}
              fill={h.change >= 0 ? "var(--radar-expansion)" : "var(--radar-pressure)"}
              opacity={hovered === null || hovered === i ? 1 : 0.55}
            >
              <title>
                {sessionLabel(h.day)}: {money(h.price)}, {h.shares.toLocaleString("en-AU")} shares
              </title>
            </rect>
          );
        })}
        <path
          d={`M${x(selectedIndex)} 30V315`}
          stroke="var(--chart-4)"
          strokeDasharray="4 4"
          opacity="0.7"
        />
        <circle
          cx={x(selectedIndex)}
          cy={y(selected.price)}
          r="4"
          fill="var(--card)"
          stroke="var(--chart-4)"
          strokeWidth="2"
        />
        <rect
          x="534"
          y={y(selected.price) - 10}
          width="64"
          height="20"
          rx="3"
          fill="var(--chart-4)"
        />
        <text
          x="566"
          y={y(selected.price) + 4}
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fill="var(--primary-foreground)"
        >
          {relative ? `${own(selected.price) >= 0 ? "+" : ""}${own(selected.price).toFixed(1)}%` : selected.price.toFixed(2)}
        </text>
        <rect
          x="7"
          y="20"
          width="520"
          height="297"
          fill="transparent"
          onPointerLeave={() => setHovered(null)}
          onPointerMove={(e) => {
            const svg = e.currentTarget.ownerSVGElement;
            if (!svg) return;
            const bounds = svg.getBoundingClientRect();
            const position = ((e.clientX - bounds.left) / bounds.width) * 600;
            setHovered(
              Math.max(
                0,
                Math.min(
                  history.length - 1,
                  Math.round(((position - 12) / 506) * (history.length - 1)),
                ),
              ),
            );
          }}
        />
      </svg>
      <label className="sr-only" htmlFor={`${gradientId}-session`}>
        Inspect chart day
      </label>
      <input
        id={`${gradientId}-session`}
        type="range"
        min="0"
        max={history.length - 1}
        value={selectedIndex}
        onChange={(e) => setHovered(Number(e.target.value))}
        className="w-full accent-chart-4"
      />
      <p className="mt-2 text-xs text-muted-foreground">
        30 sample trading days · fictional prices and volume, not a live ASX feed. Green volume
        bars: price up or unchanged; red: price down.
      </p>
    </section>
  );
}
