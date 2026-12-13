import { useId, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  Building2,
  FileText,
  Newspaper,
  ShieldAlert,
  type LucideIcon,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  formatProfileSync,
  isReferenceProfile,
  normaliseTicker,
  profileKeyStats,
  profileMetadata,
} from "@/lib/company-profile";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const TONES = {
  emerald: { badge: "bg-tone-emerald-soft text-primary", label: "text-primary" },
  violet: { badge: "bg-tone-violet-soft text-tone-violet", label: "text-tone-violet" },
  amber: { badge: "bg-tone-amber-soft text-tone-amber", label: "text-tone-amber" },
  sky: { badge: "bg-tone-sky-soft text-tone-sky", label: "text-tone-sky" },
} as const;
type Tone = keyof typeof TONES;

function ProfileSection({
  id,
  title,
  description,
  icon: Icon,
  tone,
  children,
}: {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  tone: Tone;
  children: ReactNode;
}) {
  return (
    <AccordionItem value={id} className="overflow-hidden rounded-2xl border bg-card/85 shadow-card backdrop-blur-md">
      <AccordionTrigger className="px-4 py-4 hover:no-underline sm:px-5">
        <span className="flex min-w-0 items-center gap-3">
          <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${TONES[tone].badge}`} aria-hidden>
            <Icon className="size-6" fill="currentColor" fillOpacity={0.14} strokeWidth={1.8} />
          </span>
          <span className="min-w-0">
            <span className="block text-base font-extrabold">{title}</span>
            <span className="mt-0.5 block text-xs font-normal leading-relaxed text-muted-foreground">{description}</span>
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="px-4 sm:px-5">{children}</AccordionContent>
    </AccordionItem>
  );
}

function ClampedText({
  text,
  lines,
  moreLabel,
}: {
  text: string;
  lines: 2 | 3;
  moreLabel: "View More" | "...more";
}) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return (
    <div className="text-sm leading-7">
      <p id={id} className={`whitespace-pre-line ${expanded ? "" : lines === 3 ? "line-clamp-3" : "line-clamp-2"}`}>
        {text || "Not supplied"}
      </p>
      <button
        type="button"
        className="mt-1 min-h-8 text-xs font-bold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setExpanded((value) => !value)}
      >
        {expanded ? (moreLabel === "View More" ? "Show Less" : "Show less") : moreLabel}
      </button>
    </div>
  );
}

function LoadingProfile({ ticker }: { ticker: string }) {
  return (
    <div className="space-y-3" role="status" aria-label={`Loading ${ticker} company profile`}>
      {["About", "Risk Assessment", "Key Stats"].map((label) => (
        <div key={label} className="h-20 animate-pulse rounded-2xl border bg-muted motion-reduce:animate-none" />
      ))}
      <span className="sr-only">Loading {ticker} company profile…</span>
    </div>
  );
}

export function CompanyProfileAccordion({ ticker }: { ticker: string }) {
  const code = normaliseTicker(ticker);
  const profile = useQuery({
    queryKey: ["company-profile", code],
    enabled: Boolean(code),
    staleTime: 30 * 60_000,
    gcTime: 60 * 60_000,
    retry: 1,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("company_profiles")
        .select("*")
        .eq("ticker", code)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  if (!code) return null;
  if (profile.isPending) return <LoadingProfile ticker={code} />;
  if (profile.isError) {
    return (
      <section className="rounded-2xl border bg-card/85 p-5 shadow-card backdrop-blur-md" aria-label={`${code} company profile`}>
        <Building2 className="size-7 text-primary" aria-hidden />
        <h3 className="mt-3 font-bold">{code} company profile could not be loaded</h3>
        <p className="mt-1 text-sm text-muted-foreground">Your research has not been changed. Check the connection and try again.</p>
        <Button type="button" variant="outline" className="mt-4" onClick={() => void profile.refetch()}>Try again</Button>
      </section>
    );
  }
  if (!profile.data) {
    return (
      <section className="rounded-2xl border border-dashed bg-card/85 p-5 shadow-card backdrop-blur-md" aria-label={`${code} company profile`}>
        <Building2 className="size-7 text-primary" aria-hidden />
        <h3 className="mt-3 font-bold">{code} · Company Profile</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">No reference or synced company profile has been supplied for this ticker yet. Financial figures will stay unavailable rather than being filled with sample values.</p>
      </section>
    );
  }

  const data = profile.data;
  const reference = isReferenceProfile(data);
  return (
    <section className="@container min-w-0 space-y-3" aria-label={`${code} company profile`}>
      <header className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-primary">Company Profile · {code}</p>
          <h3 className="mt-1 text-lg font-extrabold">{data.company_name}</h3>
        </div>
        <Badge variant="outline">{data.is_etf ? "ETF research" : "Company research"}</Badge>
      </header>

      <Accordion type="multiple" defaultValue={["about"]} className="space-y-3">
        <ProfileSection id="about" title="About" description="What the company does & where it operates" icon={Building2} tone="emerald">
          <ClampedText text={data.about_summary} lines={3} moreLabel="View More" />
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            {profileMetadata(data).map(({ label, value }) => (
              <div key={label} className="rounded-xl bg-tone-emerald-soft/55 p-3">
                <dt className="text-xs font-extrabold text-primary">{label}</dt>
                <dd className="mt-1 font-sans text-sm font-medium leading-relaxed">{value || "Not supplied"}</dd>
              </div>
            ))}
          </dl>
        </ProfileSection>

        <ProfileSection id="risk" title="Risk Assessment" description="Volatility, risk drivers & portfolio role" icon={ShieldAlert} tone="violet">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-tone-violet-soft text-tone-violet hover:bg-tone-violet-soft">Risk tier · {data.risk_tier}</Badge>
            <span className="text-xs leading-relaxed text-muted-foreground">{data.volatility_note}</span>
          </div>
          <div className="mt-4 space-y-3">
            <section className="rounded-xl border border-tone-amber/25 bg-tone-amber-soft p-4">
              <h4 className="text-sm font-extrabold text-tone-amber">Key Business & Sector Risk Drivers</h4>
              <p className="mt-2 whitespace-pre-line text-sm leading-7">{data.key_risk_factors}</p>
            </section>
            <section className="rounded-xl border border-tone-teal/25 bg-tone-teal-soft p-4">
              <h4 className="text-sm font-extrabold text-tone-teal">Defensive & Diversification Characteristics</h4>
              <p className="mt-2 whitespace-pre-line text-sm leading-7">{data.diversification_role}</p>
            </section>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Educational context only. These factors are not a prediction, personal recommendation or instruction to trade.</p>
        </ProfileSection>

        <ProfileSection id="stats" title="Key Stats" description="Valuation, fundamentals & earnings" icon={BarChart3} tone="amber">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {profileKeyStats(data).map(({ label, value }) => (
              <div key={label} className="min-w-0 rounded-xl bg-tone-amber-soft/65 p-3">
                <dt className="text-xs font-extrabold text-tone-amber">{label}</dt>
                <dd className="mt-1 break-words font-mono text-sm font-bold tabular-nums">{value || "—"}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">A dash means the figure was not supplied. Ratios use different units and dates, so compare them only with matching company reports and definitions.</p>
        </ProfileSection>

        <ProfileSection id="financials" title="Financials & ASX Filings" description="Earnings & official disclosures" icon={FileText} tone="sky">
          <dl className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3">
            {[
              ["Revenue YoY", data.revenue_yoy],
              ["EPS", data.eps_value],
              ["Latest Filing", data.announcement_date],
            ].map(([label, value]) => (
              <div key={label} className="rounded-full bg-tone-sky-soft px-3 py-2 text-center">
                <dt className="text-[10px] font-bold uppercase tracking-wide text-tone-sky">{label}</dt>
                <dd className="mt-0.5 break-words font-mono text-xs font-bold tabular-nums">{value || "—"}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-extrabold">ASX Announcement Summary</h4>
              <Badge variant="outline">{data.announcement_category}</Badge>
              {data.is_price_sensitive ? <Badge className="bg-tone-amber-soft text-destructive hover:bg-tone-amber-soft">Price Sensitive</Badge> : null}
            </div>
            <div className="mt-2"><ClampedText text={data.asx_announcement_summary} lines={2} moreLabel="...more" /></div>
          </div>
        </ProfileSection>

        <ProfileSection id="news" title="News Headlines" description="Latest market briefings" icon={Newspaper} tone="amber">
          <h4 className="text-sm font-extrabold">Ticker News Summary</h4>
          <div className="mt-2"><ClampedText text={data.news_summary} lines={2} moreLabel="...more" /></div>
          <p className="mt-3 break-words text-xs leading-relaxed text-muted-foreground">Sources: {data.news_sources_text || "Not supplied"}</p>
        </ProfileSection>
      </Accordion>

      <footer className="flex flex-wrap items-center justify-between gap-2 px-2 text-[11px] leading-relaxed text-muted-foreground">
        <span>Educational company profile • External web links disabled for school research</span>
        <span className="font-mono tabular-nums">{reference ? "Reference profile" : `Last synced: ${formatProfileSync(data.updated_at)}`}</span>
      </footer>
    </section>
  );
}
