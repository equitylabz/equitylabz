import type { DeckSlide } from "@/lib/decks/types";
import { FRANKING_EXAMPLE, PE_EXAMPLE } from "@/lib/decks/valuation-mechanics";
const radarTiles = [
  {
    name: "Steady Uptrend",
    note: "Price ≥0 · RelVol <1×",
    x: 55,
    y: 30,
    color: "var(--tone-amber)",
    soft: "var(--tone-amber-soft)",
  },
  {
    name: "High-Conviction Expansion",
    note: "Price ≥0 · RelVol ≥1×",
    x: 350,
    y: 30,
    color: "var(--tone-emerald)",
    soft: "var(--tone-emerald-soft)",
  },
  {
    name: "Orderly Consolidation",
    note: "Price <0 · RelVol <1×",
    x: 55,
    y: 205,
    color: "var(--tone-slate)",
    soft: "var(--tone-slate-soft)",
  },
  {
    name: "Heavy Selling Pressure",
    note: "Price <0 · RelVol ≥1×",
    x: 350,
    y: 205,
    color: "var(--home-coral)",
    soft: "var(--home-coral-soft)",
  },
];
export function DeckDiagram({ kind }: { kind: NonNullable<DeckSlide["diagram"]> }) {
  if (kind === "radar")
    return (
      <figure className="mt-5 rounded-2xl border bg-card p-3">
        <figcaption className="text-xs font-semibold text-muted-foreground">
          Price direction × relative participation · schematic
        </figcaption>
        <svg
          viewBox="0 0 660 385"
          role="img"
          aria-label="Four Radar quadrants: Steady Uptrend and Expansion above zero price change; Consolidation and Selling Pressure below. Relative volume increases left to right."
          className="mt-3 w-full"
        >
          {radarTiles.map((tile) => (
            <g key={tile.name}>
              <rect x={tile.x} y={tile.y} width="255" height="130" rx="16" fill={tile.soft} />
              <text
                x={tile.x + 15}
                y={tile.y + 29}
                fill={tile.color}
                fontSize="13"
                fontWeight="bold"
              >
                {tile.name}
              </text>
              <text
                x={tile.x + 15}
                y={tile.y + 52}
                fill="var(--muted-foreground)"
                fontSize="12"
                fontFamily="var(--font-mono)"
              >
                {tile.note}
              </text>
              <circle
                cx={tile.x + 170}
                cy={tile.y + 88}
                r="23"
                fill={tile.color}
                fillOpacity=".2"
                stroke={tile.color}
              />
              <text
                x={tile.x + 170}
                y={tile.y + 92}
                textAnchor="middle"
                fontSize="11"
                fill="var(--foreground)"
                fontFamily="var(--font-mono)"
              >
                {tile.name === "Steady Uptrend" ? "CSL" : "WES"}
              </text>
            </g>
          ))}
          <path
            d="M35 345V12m-5 7 5-7 5 7M35 183h590M330 12v333M50 353h570m-7-5 7 5-7 5"
            fill="none"
            stroke="var(--muted-foreground)"
            strokeWidth="1.5"
          />
          <text
            x="330"
            y="372"
            textAnchor="middle"
            fontSize="12"
            fill="var(--muted-foreground)"
            fontFamily="var(--font-mono)"
          >
            Relative volume → · divider at 1×
          </text>
          <text
            transform="translate(16 185) rotate(-90)"
            textAnchor="middle"
            fontSize="12"
            fill="var(--muted-foreground)"
          >
            Δ Price % →
          </text>
        </svg>
      </figure>
    );
  if (kind === "valuation")
    return (
      <figure className="mt-5 rounded-2xl border bg-card p-4">
        <figcaption className="text-xs text-muted-foreground">
          Worked P/E multiple · context is required at every level
        </figcaption>
        <svg
          viewBox="0 0 600 155"
          className="mt-3 w-full"
          role="img"
          aria-label="P/E calculation: price 45 dollars divided by EPS 3 dollars equals 15 times. A higher or lower multiple alone is not a valuation verdict."
        >
          {[
            { x: 10, value: "$45", label: "Share price" },
            { x: 215, value: "$3", label: "Annual EPS" },
            { x: 420, value: `${PE_EXAMPLE}×`, label: "P/E multiple" },
          ].map((item) => (
            <g key={item.label}>
              <rect
                x={item.x}
                y="10"
                width="170"
                height="100"
                rx="18"
                fill="var(--tone-sky-soft)"
              />
              <text
                x={item.x + 85}
                y="52"
                textAnchor="middle"
                fill="var(--tone-sky)"
                fontSize="30"
                fontFamily="var(--font-mono)"
              >
                {item.value}
              </text>
              <text
                x={item.x + 85}
                y="82"
                textAnchor="middle"
                fill="var(--muted-foreground)"
                fontSize="13"
              >
                {item.label}
              </text>
            </g>
          ))}
          <text x="195" y="65" textAnchor="middle" fill="var(--foreground)" fontSize="24">
            ÷
          </text>
          <text x="398" y="65" textAnchor="middle" fill="var(--foreground)" fontSize="24">
            =
          </text>
          <path
            d="M35 132h530"
            stroke="var(--tone-sky)"
            strokeWidth="8"
            strokeLinecap="round"
            opacity=".25"
          />
          <text x="300" y="152" textAnchor="middle" fill="var(--muted-foreground)" fontSize="10">
            Investigate earnings quality, growth assumptions and business risk
          </text>
        </svg>
      </figure>
    );
  return (
    <figure className="mt-5 rounded-2xl border bg-card p-4">
      <figcaption className="text-xs text-muted-foreground">
        Hypothetical fully franked dividend · 30% company tax assumption
      </figcaption>
      <svg
        viewBox="0 0 600 250"
        className="mt-3 w-full"
        role="img"
        aria-label="100 dollars pre-tax profit, 30 dollars company tax paid, 70 dollars cash dividend. The 30 dollar franking credit is not extra dividend cash."
      >
        <path d="M45 210h510" stroke="var(--border)" />
        <rect x="65" y="35" width="110" height="175" rx="12" fill="var(--tone-sky)" />
        <rect x="245" y="35" width="110" height="52.5" rx="10" fill="var(--tone-amber)" />
        <rect x="425" y="87.5" width="110" height="122.5" rx="12" fill="var(--tone-emerald)" />
        <path d="M175 35h70M355 87.5h70" stroke="var(--muted-foreground)" strokeDasharray="5 4" />
        {[
          { x: 120, y: 25, v: `$${FRANKING_EXAMPLE.profit}`, label: "Pre-tax profit" },
          { x: 300, y: 25, v: `$${FRANKING_EXAMPLE.tax}`, label: "Company tax paid" },
          { x: 480, y: 77, v: `$${FRANKING_EXAMPLE.cash}`, label: "Cash dividend" },
        ].map((item) => (
          <g key={item.label}>
            <text
              x={item.x}
              y={item.y}
              textAnchor="middle"
              fill="var(--foreground)"
              fontFamily="var(--font-mono)"
              fontSize="19"
            >
              {item.v}
            </text>
            <text
              x={item.x}
              y="234"
              textAnchor="middle"
              fill="var(--muted-foreground)"
              fontSize="12"
            >
              {item.label}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
