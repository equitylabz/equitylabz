import { useId, useMemo } from "react";
import { forceCollide, forceSimulation, forceX, forceY, type SimulationNodeDatum } from "d3-force";
import { type RadarPoint } from "@/lib/demo-radar";
import { quadrantIndex, QUADRANT_STYLE, viewHistory } from "@/lib/radar-view-data";

type Props = {
  points: RadarPoint[];
  selected: string;
  onSelect: (code: string) => void;
  trails: number;
  held?: string[];
  moving?: boolean;
};
const x = (p: RadarPoint) => 70 + Math.min(2.5, Math.max(0, p.volume)) * 332;
const y = (p: RadarPoint) => 290 - Math.max(-4, Math.min(4, p.change)) * 53.75;
type Node = SimulationNodeDatum & {
  point: RadarPoint;
  anchorX: number;
  anchorY: number;
  r: number;
  quadrant: number;
};
export function RadarChart({
  points,
  selected,
  onSelect,
  trails,
  held = [],
  moving = true,
}: Props) {
  const id = useId().replace(/:/g, "");
  const nodes = useMemo(() => {
    const data: Node[] = points.map((point) => ({
      point,
      anchorX: x(point),
      anchorY: y(point),
      x: x(point),
      y: y(point),
      r: point.code.length > 4 ? 27 : 23,
      quadrant: quadrantIndex(point),
    }));
    const simulation = forceSimulation(data)
      .force("x", forceX<Node>((p) => p.anchorX).strength(0.3))
      .force("y", forceY<Node>((p) => p.anchorY).strength(0.3))
      .force("collide", forceCollide<Node>((p) => p.r + 3).iterations(4))
      .stop();
    for (let i = 0; i < 180; i++) {
      simulation.tick();
      for (const p of data) {
        const left = p.quadrant === 1 || p.quadrant === 2;
        const upper = p.quadrant < 2;
        p.x = Math.max(
          (left ? 70 : 402) + p.r + 3,
          Math.min((left ? 402 : 900) - p.r - 3, p.x ?? p.anchorX),
        );
        p.y = Math.max(
          (upper ? 75 : 290) + p.r + 3,
          Math.min((upper ? 290 : 505) - p.r - 3, p.y ?? p.anchorY),
        );
      }
    }
    return data;
  }, [points]);
  return (
    <div className={`overflow-x-auto rounded-lg border bg-card ${moving ? "" : "radar-paused"}`}>
      <svg
        viewBox="0 0 960 580"
        role="group"
        aria-label="Interactive price change and relative volume Radar"
        className="w-full min-w-[620px]"
      >
        <defs>
          {QUADRANT_STYLE.map((q) => (
            <radialGradient id={`${id}-${q.key}`} key={q.key}>
              <stop offset="0%" stopColor={`var(--radar-${q.key})`} stopOpacity="0" />
              <stop offset="55%" stopColor={`var(--radar-${q.key})`} stopOpacity="0.04" />
              <stop offset="100%" stopColor={`var(--radar-${q.key})`} stopOpacity="0.35" />
            </radialGradient>
          ))}
        </defs>
        <rect x="70" y="75" width="332" height="215" fill="var(--radar-drift-soft)" />
        <rect x="402" y="75" width="498" height="215" fill="var(--radar-expansion-soft)" />
        <rect x="70" y="290" width="332" height="215" fill="var(--radar-consolidation-soft)" />
        <rect x="402" y="290" width="498" height="215" fill="var(--radar-pressure-soft)" />
        <g stroke="var(--border)">
          {[-3, -2, -1, 1, 2, 3].map((v) => (
            <path key={v} d={`M70 ${290 - v * 53.75}H900`} />
          ))}
          {[0.5, 1.5, 2].map((v) => (
            <path key={v} d={`M${70 + v * 332} 75V505`} />
          ))}
        </g>
        <path d="M70 290H900M402 75V505" stroke="var(--muted-foreground)" strokeDasharray="5 5" />
        <g fontSize="15" fontWeight="700">
          <text x="86" y="58" fill="var(--radar-drift)">
            Drift
          </text>
          <text x="419" y="58" fill="var(--radar-expansion)">
            Expansion
          </text>
          <text x="86" y="531" fill="var(--radar-consolidation)">
            Consolidation
          </text>
          <text x="419" y="531" fill="var(--radar-pressure)">
            Selling pressure
          </text>
        </g>
        <g fill="var(--muted-foreground)" fontSize="12">
          <text x="410" y="569" textAnchor="middle">
            Relative volume · 20-close average →
          </text>
          <text x="18" y="320" transform="rotate(-90 18 320)" textAnchor="middle">
            Daily price change (%) →
          </text>
          {[-4, -2, 0, 2, 4].map((v) => (
            <text key={v} x="58" y={294 - v * 53.75} textAnchor="end">
              {v > 0 ? "+" : ""}
              {v}%
            </text>
          ))}
          {[0, 0.5, 1, 1.5, 2, 2.5].map((v) => (
            <text key={v} x={70 + v * 332} y="548" textAnchor="middle">
              {v}×
            </text>
          ))}
        </g>
        {nodes.map((node) => {
          const { point: p } = node;
          const active = p.code === selected;
          const q = QUADRANT_STYLE[node.quadrant];
          if (!q) return null;
          const history = trails ? viewHistory(p, trails) : [];
          const color = `var(--radar-${q.key})`;
          return (
            <g key={p.code}>
              {history.slice(1).map((h, i) => {
                const prev = history[i];
                return prev ? (
                  <path
                    key={h.day}
                    d={`M${x(prev)} ${y(prev)}L${x(h)} ${y(h)}`}
                    stroke={color}
                    strokeWidth={active ? 2 : 1}
                    opacity={active ? 0.45 : 0.09}
                    fill="none"
                  />
                ) : null;
              })}
              <path
                d={`M${node.anchorX} ${node.anchorY}L${node.x ?? 0} ${node.y ?? 0}`}
                stroke={color}
                opacity={active ? 0.7 : 0.2}
              />
              <circle cx={node.anchorX} cy={node.anchorY} r="2" fill={color} />
            </g>
          );
        })}
        {[...nodes]
          .sort((a, b) => Number(a.point.code === selected) - Number(b.point.code === selected))
          .map((node) => {
            const p = node.point;
            const active = p.code === selected;
            const q = QUADRANT_STYLE[node.quadrant];
            if (!q) return null;
            const color = `var(--radar-${q.key})`;
            return (
              <g
                key={p.code}
                transform={`translate(${node.x ?? 0} ${node.y ?? 0})`}
                className="radar-bubble cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${p.name}`}
                aria-pressed={active}
                onClick={() => onSelect(p.code)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(p.code);
                  }
                }}
              >
                <title>
                  {p.name}: {p.change.toFixed(2)}%, {p.volume.toFixed(2)}× volume · {q.name}
                </title>
                {active || held.includes(p.code) ? (
                  <circle
                    r={node.r + 4}
                    fill="none"
                    stroke={active ? color : "var(--foreground)"}
                    strokeWidth="1.5"
                    strokeDasharray={active ? undefined : "3 3"}
                  />
                ) : null}
                <g className="radar-bubble-motion">
                  <circle
                    r={node.r}
                    fill={`url(#${id}-${q.key})`}
                    stroke={color}
                    strokeWidth={active ? 2.5 : 1.5}
                  />
                </g>
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={p.code.length > 5 ? 10 : 12}
                  fontWeight="700"
                  fill="var(--foreground)"
                  pointerEvents="none"
                >
                  {p.code.length > 8 ? (p.code === "MARKET" ? "MARKET" : "SECTOR") : p.code}
                </text>
              </g>
            );
          })}
      </svg>
    </div>
  );
}
