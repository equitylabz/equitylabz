import { pointHistory, type RadarPoint } from "@/lib/demo-radar";

type Props = {
  points: RadarPoint[];
  selected: string;
  onSelect: (code: string) => void;
  trails: number;
  held?: string[];
};
const x = (p: RadarPoint) => 60 + Math.min(2.5, Math.max(0, p.volume)) * 232;
const y = (p: RadarPoint) => 205 - Math.max(-4, Math.min(4, p.change)) * 40;
const shortSector: Record<string, string> = {
  "Information Technology": "Technology",
  "Consumer Discretionary": "Discretionary",
  "Consumer Staples": "Staples",
  "Communication Services": "Communication",
  "Health Care": "Health",
  "Real Estate": "Property",
};

export function RadarChart({ points, selected, onSelect, trails, held = [] }: Props) {
  return (
    <svg
      viewBox="0 0 700 430"
      role="group"
      aria-label="Interactive price change and relative volume Radar"
      className="w-full rounded-lg border bg-card"
    >
      <rect x="60" y="45" width="232" height="160" fill="var(--gold-soft)" />
      <rect x="292" y="45" width="348" height="160" fill="var(--secondary)" />
      <rect x="60" y="205" width="232" height="160" fill="var(--muted)" />
      <rect x="292" y="205" width="348" height="160" fill="var(--background)" />
      <g stroke="var(--border)">
        {[-3, -2, -1, 1, 2, 3].map((v) => (
          <path key={v} d={`M60 ${205 - v * 40}H640`} />
        ))}
      </g>
      <path d="M60 205H640M292 45V365" stroke="var(--muted-foreground)" strokeDasharray="4 4" />
      <g fill="var(--muted-foreground)" fontSize="12">
        <text x="75" y="65">
          Drift
        </text>
        <text x="305" y="65">
          Expansion
        </text>
        <text x="75" y="354">
          Consolidation
        </text>
        <text x="305" y="354">
          Selling pressure
        </text>
        <text x="260" y="416">
          Relative volume (20-close average) →
        </text>
        <text x="17" y="265" transform="rotate(-90 17 265)">
          Daily price change (%) →
        </text>
        {[-4, -2, 0, 2, 4].map((v) => (
          <text key={v} x="48" y={209 - v * 40} textAnchor="end">
            {v > 0 ? "+" : ""}
            {v}
          </text>
        ))}
        {[0, 0.5, 1, 1.5, 2, 2.5].map((v) => (
          <text key={v} x={60 + v * 232} y="387" textAnchor="middle">
            {v}×
          </text>
        ))}
      </g>
      {points.map((point) => {
        const active = point.code === selected;
        const history = trails ? pointHistory(point, trails) : [];
        const color = point.change >= 0 ? "var(--primary)" : "var(--destructive)";
        return (
          <g key={point.code}>
            {history.slice(1).map((p, i) => {
              const previous = history[i];
              return previous ? (
                <path
                  key={p.day}
                  d={`M${x(previous)} ${y(previous)}L${x(p)} ${y(p)}`}
                  stroke={color}
                  strokeWidth={active ? 2.5 : 1}
                  opacity={active ? 0.25 + ((i + 1) / history.length) * 0.65 : 0.1}
                  fill="none"
                />
              ) : null;
            })}
            {active
              ? history
                  .slice(0, -1)
                  .map((p) => <circle key={p.day} cx={x(p)} cy={y(p)} r="2" fill={color} />)
              : null}
            <circle
              cx={x(point)}
              cy={y(point)}
              r={active ? 9 : 6}
              fill={color}
              opacity={active ? 1 : 0.7}
              stroke={held.includes(point.code) ? "var(--foreground)" : "var(--card)"}
              strokeWidth={held.includes(point.code) ? 3 : 1}
              role="button"
              tabIndex={0}
              aria-label={`Inspect ${point.name}`}
              aria-pressed={active}
              onClick={() => onSelect(point.code)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(point.code);
                }
              }}
              className="cursor-pointer focus:outline-ring"
            >
              <title>
                {point.name}: {point.change.toFixed(2)}%, {point.volume.toFixed(2)}× volume
              </title>
            </circle>
            {points.length <= 3 || (points.length <= 12 && point.price > 0) || active ? (
              <text
                x={Math.min(610, x(point) + 12)}
                y={Math.max(80, y(point) - 10)}
                textAnchor={x(point) > 520 ? "end" : "start"}
                fontSize={active ? "13" : "11"}
                fontWeight={active ? "700" : "500"}
                fill="var(--foreground)"
                pointerEvents="none"
              >
                {shortSector[point.code] ?? point.code}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
