import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BriefcaseBusiness,
  Eye,
  GitCompareArrows,
  Minus,
  Plus,
  Newspaper,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { money, sessionLabel } from "@/lib/demo-market";
import { quadrantIndex, QUADRANT_STYLE, viewHistory } from "@/lib/radar-view-data";
import type { RadarPoint } from "@/lib/demo-radar";

type Props = {
  point: RadarPoint | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  held: boolean;
  saved: boolean;
  tradable: boolean;
  ready: boolean;
  currentSession: boolean;
  sinceBuy: number | undefined;
  onWatchlist: () => void;
  onTrade: () => void;
  onCompare: () => void;
};
const percent = (n: number) => `${n > 0 ? "+" : ""}${n.toFixed(2)}%`;

export function RadarInformation(props: Props) {
  const { point: p } = props;
  if (!p) return null;
  const index = quadrantIndex(p);
  const q = QUADRANT_STYLE[index];
  if (!q) return null;
  const history = viewHistory(p, 30);
  const prices = history.map((h) => h.price);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const first = prices[0];
  const periodChange = first && p.price > 0 ? (p.price / first - 1) * 100 : undefined;
  const line = history
    .map(
      (h, i) =>
        `${20 + (i * 560) / Math.max(history.length - 1, 1)},${140 - ((h.price - low) / (high - low || 1)) * 110}`,
    )
    .join(" ");
  const newsQuery = encodeURIComponent(`"${p.name}" ASX ${p.code}`);
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent
        className={`radar-${q.key} radar-information max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-2xl overflow-y-auto rounded-lg p-5 sm:p-6`}
      >
        <DialogHeader className="text-left pr-6">
          <div className="flex items-center gap-3">
            <DialogTitle className="text-3xl font-bold">{p.code}</DialogTitle>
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
            Fictional close · {sessionLabel(p.day)} · not live market data
          </p>
        </DialogHeader>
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
          <h3 className="font-bold">Why this quadrant?</h3>
          <p className="text-sm">
            {p.code} {p.change === 0 ? "was unchanged" : p.change > 0 ? "rose" : "fell"}{" "}
            {percent(p.change)} with {p.volume.toFixed(2)}× its usual trading volume.{" "}
            {q.description}.
          </p>
          <p className="text-sm text-muted-foreground">
            Usual volume: {p.averageShares.toLocaleString("en-AU")} shares, averaged over the prior
            20 sample closes. Above 1× is busier than usual; below 1× is quieter.
          </p>
        </section>
        {p.price > 0 && history.length > 1 ? (
          <section className="border-y py-4">
            <h3 className="font-bold">30 illustrative closes</h3>
            <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
              {[
                ["Period change", periodChange === undefined ? "—" : percent(periodChange)],
                ["Sample high", money(high)],
                ["Sample low", money(low)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="mt-1 font-bold">{value}</dd>
                </div>
              ))}
            </dl>
            <svg
              viewBox="0 0 600 175"
              className="mt-2 w-full"
              role="img"
              aria-label={`${p.code} fictional closing prices over 30 sample sessions`}
            >
              <path d="M20 30H580M20 140H580" stroke="var(--border)" strokeDasharray="4 4" />
              <polyline
                points={line}
                fill="none"
                stroke="var(--quadrant-color)"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <g fill="var(--muted-foreground)" fontSize="12">
                <text x="20" y="168">
                  {sessionLabel(history[0]?.day ?? p.day)}
                </text>
                <text x="580" y="168" textAnchor="end">
                  {sessionLabel(p.day)}
                </text>
              </g>
            </svg>
            <p className="text-xs text-muted-foreground">
              Generated classroom history, not observed prices. Sample highs and lows are not
              support or resistance predictions.
            </p>
          </section>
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
        <div className="flex flex-wrap gap-2 border-t pt-4">
          {props.tradable ? (
            <>
              <Button variant="outline" disabled={!props.ready} onClick={props.onWatchlist}>
                {props.saved ? <Minus /> : <Plus />}
                {props.saved ? "Remove from watchlist" : "Add to watchlist"}
              </Button>
              <Button disabled={!props.ready || !props.currentSession} onClick={props.onTrade}>
                Practice decision
                <ArrowRight />
              </Button>
              {p.price > 0 ? (
                <Button variant="ghost" onClick={props.onCompare}>
                  <GitCompareArrows />
                  Compare
                </Button>
              ) : null}
            </>
          ) : (
            <p className="text-xs text-muted-foreground">
              Observation-only example. This ticker is not available for practice orders or
              watchlist additions.
            </p>
          )}
          {!props.currentSession ? (
            <p className="w-full text-xs text-muted-foreground">
              Return to the portfolio session to open a practice order; replay prices cannot be
              used.
            </p>
          ) : null}
          <div className="flex w-full flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to="/portfolio">
                <BriefcaseBusiness />
                Portfolio
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/watchlist">
                <Eye />
                Watchlist
              </Link>
            </Button>
          </div>
        </div>
        <section className="space-y-3 border-t pt-4">
          <h3 className="flex items-center gap-2 font-bold">
            <Newspaper className="size-4 quadrant-ink" />
            News & company disclosures
          </h3>
          <p className="text-xs text-muted-foreground">
            No news feed is connected. These links search real, current sources; they do not explain
            or validate this fictional close.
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
      </DialogContent>
    </Dialog>
  );
}
