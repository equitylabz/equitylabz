import { useState, type ReactNode } from "react";
import { useSearch, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCircle2, ShieldCheck } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { submitHealthReflection } from "@/lib/portfolio-health.functions";
import { usePortfolioHealthRecords } from "@/hooks/use-portfolio-health";
import { accountQuery } from "@/hooks/use-account";
import { useDemo } from "./DemoProvider";
import {
  portfolioHealthEvents,
  validHealthReflection,
  HEALTH_XP,
  type HealthEvent,
  type HealthReflection,
} from "@/lib/portfolio-health";
import { money, sourceLabel, type PortfolioFeed, type FeedSource } from "@/lib/portfolio";
import type { WatchlistFeed } from "@/lib/watchlist-feed";
import { safeMarketUrl } from "@/lib/market-evidence";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const FIELDS = [
  [
    "observation",
    "Observe: what changed?",
    "Describe the movement and its effect on your portfolio.",
  ],
  [
    "evidence",
    "Investigate: evidence and uncertainty",
    "Name a dated source or explain which evidence is unavailable. What remains uncertain?",
  ],
  [
    "thesis",
    "Update my thesis",
    "Explain whether your reasoning is stronger, weaker or unchanged, and why.",
  ],
  ["review_trigger", "My next review trigger", "What new evidence would make you reconsider?"],
] as const;
const RESPONSE_LABELS: Record<string, string> = {
  unchanged: "Keep my portfolio unchanged",
  investigate: "Investigate further",
  "consider-order": "Consider a practice order",
};

export function PortfolioHealthCheck({
  state,
  feed,
  source,
  news,
  newsSource,
  preview,
  loading,
  children,
}: {
  state: ReturnType<typeof useDemo>["state"];
  feed: PortfolioFeed;
  source: FeedSource;
  news: WatchlistFeed;
  newsSource: FeedSource;
  preview: boolean;
  loading: boolean;
  children: ReactNode;
}) {
  const { guest, view, setTradeCode } = useDemo();
  const search = useSearch({ strict: false });
  const navigate = useNavigate();
  const [guestEvent, setGuestEvent] = useState("");
  const records = usePortfolioHealthRecords();
  const events = portfolioHealthEvents(state, feed, source, news, newsSource);
  const selected =
    events.find((event) => event.id === (guest ? guestEvent : search.health)) ?? events[0];
  const sample = guest || preview || view !== "student" || source === "sample";
  if (loading)
    return (
      <section
        id="portfolio-health-check"
        aria-labelledby="portfolio-health-check-title"
        className="rounded-2xl border bg-card p-5 shadow-card"
      >
        <h2 id="portfolio-health-check-title" className="text-xl font-bold">
          Portfolio Health Check
        </h2>
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          Loading closing prices and available news…
        </p>
      </section>
    );
  const saved = sample
    ? undefined
    : records.data?.find((record) => record.close_date === selected?.closeDate);
  return (
    <section
      id="portfolio-health-check"
      aria-labelledby="portfolio-health-check-title"
      className="min-w-0 scroll-mt-6 rounded-2xl border border-primary/30 bg-card p-5 shadow-card"
    >
      <h2 id="portfolio-health-check-title" className="flex items-center gap-2 text-xl font-bold">
        <ShieldCheck className="size-6 text-primary" />
        Portfolio Health Check
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Your morning review of the last trading day. Notice → investigate → reflect → decide.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Badge variant="outline">
          {sourceLabel(source)} · {feed.closeDate}
        </Badge>
        <Badge variant="secondary">{saved ? "Reflection saved" : "New"}</Badge>
        <Badge variant="outline">
          {sample ? "Preview · no account XP" : `+${HEALTH_XP} XP · once per market-close date`}
        </Badge>
      </div>
      <div className="mt-4 grid gap-2" role="group" aria-label="Portfolio events">
        {events.map((event) => (
          <Button
            key={event.id}
            variant={selected?.id === event.id ? "secondary" : "outline"}
            className="h-auto justify-start whitespace-normal py-3 text-left"
            aria-pressed={selected?.id === event.id}
            onClick={() => {
              if (guest) setGuestEvent(event.id);
              else
                void navigate({
                  to: "/portfolio",
                  search: { health: event.id },
                  hash: "portfolio-health-check",
                  replace: true,
                });
            }}
          >
            <Bell className="size-4 shrink-0" />
            {event.title}
          </Button>
        ))}
      </div>
      {selected ? (
        <>
          <div
            className="mt-4 rounded-xl bg-tone-emerald-soft p-4"
            aria-label="Selected portfolio event"
          >
            <h3 className="font-bold">{selected.title}</h3>
            {selected.impact !== undefined ? (
              <p
                className={`mt-2 font-mono text-sm font-bold ${selected.impact < 0 ? "text-destructive" : "text-primary"}`}
              >
                {selected.impact >= 0 ? "+" : ""}
                {money(selected.impact)} · price-move exposure using current shares, not return
                since purchase
              </p>
            ) : null}
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{selected.detail}</p>
            {selected.url ? (
              <a
                className="mt-2 inline-block text-sm font-semibold underline"
                href={safeMarketUrl(selected.url)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Read dated source · {selected.published}
              </a>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground">
                {selected.kind === "movement"
                  ? "No cause is inferred from the price move. Review the news events or explain the evidence gap."
                  : "No dated market story is asserted for this review."}
              </p>
            )}
          </div>
          {saved ? (
            <section className="mt-4 rounded-xl border p-4" aria-label="Saved health reflection">
              <h3 className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="size-5 text-primary" />
                Reflection saved · {saved.close_date}
              </h3>
              <p className="mt-2 text-xs text-muted-foreground">
                +25 XP banked for this market-close date. Reviewed event:{" "}
                {typeof saved.event === "object" && saved.event && "title" in saved.event
                  ? String(saved.event["title"])
                  : "Portfolio review"}
                . One completed check is saved per close; revisiting another alert does not award
                extra XP.
              </p>
              <dl className="mt-3 space-y-3">
                {FIELDS.map(([key, label]) => (
                  <div key={key}>
                    <dt className="text-xs font-bold text-muted-foreground">{label}</dt>
                    <dd className="mt-1 whitespace-pre-wrap text-sm">{saved[key]}</dd>
                  </div>
                ))}
                <div>
                  <dt className="text-xs font-bold text-muted-foreground">Portfolio response</dt>
                  <dd className="mt-1 text-sm">{RESPONSE_LABELS[saved.response]}</dd>
                </div>
              </dl>
              {saved.response === "consider-order" &&
              typeof saved.event === "object" &&
              saved.event &&
              "code" in saved.event &&
              typeof saved.event["code"] === "string" ? (
                <Button
                  type="button"
                  variant="outline"
                  className="mt-3"
                  onClick={() => {
                    const code =
                      typeof saved.event === "object" && saved.event && "code" in saved.event
                        ? saved.event["code"]
                        : null;
                    if (typeof code === "string") setTradeCode(code);
                    document
                      .getElementById("order-ticket")
                      ?.scrollIntoView({ behavior: "auto", block: "start" });
                  }}
                >
                  Open guarded order ticket
                </Button>
              ) : null}
            </section>
          ) : (
            <HealthReflectionForm
              key={`${selected.closeDate}:${selected.id}:${sample}`}
              event={selected}
              sample={sample}
            />
          )}
        </>
      ) : null}
      <p className="mt-4 text-xs text-muted-foreground">
        Alerts use supplied holding prices (3% moves or more) and recent dated stories. Sector and
        interest-rate developments appear only when supplied in a relevant story; there is no
        dedicated macroeconomic feed. No alert is a stock tip.
      </p>
      {records.isError && !sample ? (
        <p role="alert" className="mt-3 text-sm text-destructive">
          Your saved reflections are temporarily unavailable. Please retry before submitting.
        </p>
      ) : null}
      {!sample && records.data && records.data.length > 0 ? (
        <details className="mt-4 rounded-lg border p-3">
          <summary className="cursor-pointer text-sm font-bold">
            Previous health checks ({records.data.length})
          </summary>
          <div className="mt-3 space-y-3">
            {records.data.map((record) => (
              <article key={record.close_date} className="border-t pt-3">
                <h3 className="text-sm font-bold">
                  {record.close_date} · {RESPONSE_LABELS[record.response]}
                </h3>
                <p className="mt-1 whitespace-pre-wrap text-sm">{record.thesis}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Review trigger: {record.review_trigger}
                </p>
              </article>
            ))}
          </div>
        </details>
      ) : null}
      <details className="mt-5 border-t pt-4">
        <summary className="cursor-pointer font-bold">Diversification snapshot</summary>
        <div className="mt-3">{children}</div>
      </details>
    </section>
  );
}

function HealthReflectionForm({
  event,
  sample,
}: {
  event: HealthEvent;
  sample: boolean;
}) {
  const { workspaceId, setTradeCode } = useDemo();
  const queryClient = useQueryClient();
  const submit = useServerFn(submitHealthReflection);
  const [form, setForm] = useState<HealthReflection>({
    observation: "",
    evidence: "",
    thesis: "",
    response: "unchanged",
    review_trigger: "",
  });
  const [previewSaved, setPreviewSaved] = useState(false);
  const [awardMessage, setAwardMessage] = useState("");
  const mutation = useMutation({
    mutationFn: async () => {
      if (sample) return null;
      return submit({ data: { event, reflection: form } });
    },
    onSuccess: async (data) => {
      if (sample) {
        setPreviewSaved(true);
        return;
      }
      const awarded =
        typeof data === "object" && data !== null && "awarded" in data && data["awarded"] === true;
      setAwardMessage(
        awarded
          ? "+25 XP saved to your account"
          : "Reflection already saved for this close; no extra XP",
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["portfolio-health", workspaceId] }),
        queryClient.invalidateQueries({ queryKey: accountQuery.queryKey }),
      ]);
    },
  });
  const valid = validHealthReflection(form);
  const touched = Boolean(form.observation || form.evidence || form.thesis || form.review_trigger);
  return (
    <form
      className="mt-4 space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) mutation.mutate();
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold">My daily reflection</h3>
        <Badge variant="outline">
          {previewSaved ? "Preview saved" : touched ? "In review" : "New"}
        </Badge>
      </div>
      <p className="text-xs text-muted-foreground">
        20–1,500 characters per answer. This checks completion, not whether your thesis is correct.
        A reasoned decision to do nothing earns the same reward.
      </p>
      {FIELDS.map(([key, label, help]) => (
        <div key={key}>
          <label className="block text-sm font-semibold" htmlFor={`health-${key}`}>
            {label}
          </label>
          <p id={`health-${key}-help`} className="mt-1 text-xs text-muted-foreground">
            {help}
          </p>
          <Textarea
            id={`health-${key}`}
            aria-describedby={`health-${key}-help`}
            className="mt-2"
            value={form[key]}
            maxLength={1500}
            disabled={previewSaved || mutation.isPending}
            onChange={(e) => setForm((old) => ({ ...old, [key]: e.target.value }))}
          />
          <p className="mt-1 text-xs text-muted-foreground">{form[key].trim().length}/20 minimum</p>
        </div>
      ))}
      <fieldset>
        <legend className="text-sm font-semibold">My portfolio response</legend>
        <div className="mt-2 space-y-2">
          {Object.entries(RESPONSE_LABELS).map(([value, label]) => (
            <label key={value} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="health-response"
                value={value}
                checked={form.response === value}
                disabled={previewSaved || mutation.isPending}
                onChange={() => setForm((old) => ({ ...old, response: value }))}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="text-xs text-muted-foreground">
        Saving never places an order. Keep names, contact details and private family information out
        of your reflection.
      </p>
      {!sample ? (
        <p className="text-xs text-muted-foreground">
          Your account and the completed market close are checked when you save.
        </p>
      ) : null}
      <Button type="submit" disabled={!valid || mutation.isPending || previewSaved}>
        {mutation.isPending
          ? "Saving…"
          : sample
            ? "Save preview reflection"
            : "Save reflection · +25 XP"}
      </Button>
      {awardMessage || previewSaved ? (
        <p role="status" className="text-sm font-bold text-primary">
          {sample ? "Preview reflection saved · no account XP" : awardMessage}
        </p>
      ) : null}
      {mutation.isError ? (
        <p role="alert" className="text-sm text-destructive">
          Your reflection could not be saved. Check that the market close is available and each
          answer meets the length requirement, then retry. No order was placed.
        </p>
      ) : null}
      {previewSaved && form.response === "consider-order" && event.code ? (
        <p className="text-xs text-muted-foreground">
          Preview only: return to My portfolio to consider an order.
        </p>
      ) : null}
      {!sample && form.response === "consider-order" && event.code ? (
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setTradeCode(event.code ?? null);
            document
              .getElementById("order-ticket")
              ?.scrollIntoView({ behavior: "auto", block: "start" });
          }}
        >
          Open guarded order ticket
        </Button>
      ) : null}
    </form>
  );
}
