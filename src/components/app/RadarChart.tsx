import { useId, useMemo, useRef, useState } from "react";
import { forceCollide, forceSimulation, forceX, forceY, type SimulationNodeDatum } from "d3-force";
import { type RadarPoint } from "@/lib/demo-radar";
import { quadrantIndex, QUADRANT_STYLE } from "@/lib/radar-view-data";
import { radarRadius, isRadarDrag, type RadarWindow } from "@/lib/conviction-radar";

const QUADRANT_NARRATIVES = [
  "Rising price · below-average volume. What evidence supports the move?",
  "Rising price · above-average volume. Participation is higher, not proof of future gains.",
  "Falling price · below-average volume. Is it company-specific or market-wide?",
  "Falling price · above-average volume. What disclosures or risks merit investigation?",
];

type Props = {
  points: RadarPoint[];
  selected: string;
  onSelect: (code: string) => void;
  held?: string[];
  moving?: boolean;
  window?: RadarWindow;
  researchMatches?: string[];
};
type Node = SimulationNodeDatum & {
  point: RadarPoint;
  anchorX: number;
  anchorY: number;
  r: number;
  quadrant: number;
};
type Gesture = { code: string; x: number; y: number; dx: number; dy: number; distance: number };

export function RadarChart({
  points,
  selected,
  onSelect,
  held = [],
  moving = true,
  window = "1D",
  researchMatches = [],
}: Props) {
  const [quadrantHelp, setQuadrantHelp] = useState<number | null>(null);
  const [helpPinned, setHelpPinned] = useState(false);
  const id = useId().replace(/:/g, "");
  const gesture = useRef<Gesture | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const priceExtent = Math.max(4, Math.ceil(Math.max(...points.map((p) => Math.abs(p.change)), 0)));
  const volumeExtent = Math.max(2.5, Math.ceil(Math.max(...points.map((p) => p.volume), 0)));
  const split = 402;
  const volumeX = (value: number) =>
    value <= 1 ? 70 + value * 332 : 402 + ((value - 1) / (volumeExtent - 1)) * 498;
  const nodes = useMemo(() => {
    const maxMovement = Math.max(...points.map((point) => Math.abs(point.change)), 0);
    const data: Node[] = points.map((point) => {
      const anchorX =
        point.volume <= 1
          ? 70 + Math.max(0, point.volume) * 332
          : 402 + ((point.volume - 1) / (volumeExtent - 1)) * 498;
      const anchorY = 290 - (point.change / priceExtent) * 215;
      return {
        point,
        anchorX,
        anchorY,
        x: anchorX,
        y: anchorY,
        r: radarRadius(point.change, maxMovement),
        quadrant: quadrantIndex(point),
      };
    });
    const simulation = forceSimulation(data)
      .force("x", forceX<Node>((p) => p.anchorX).strength(0.04))
      .force("y", forceY<Node>((p) => p.anchorY).strength(0.04))
      .force("collide", forceCollide<Node>((p) => p.r + 3).iterations(4))
      .stop();
    for (let i = 0; i < 300; i++) {
      simulation.tick();
      for (const p of data) {
        const left = p.quadrant === 1 || p.quadrant === 2;
        const upper = p.quadrant < 2;
        p.x = Math.max(
          (left ? 70 : split) + p.r + 3,
          Math.min((left ? split : 900) - p.r - 3, p.x ?? p.anchorX),
        );
        p.y = Math.max(
          (upper ? 75 : 290) + p.r + 3,
          Math.min((upper ? 290 : 505) - p.r - 3, p.y ?? p.anchorY),
        );
      }
    }
    return data;
  }, [points, priceExtent, volumeExtent, split]);

  return (
    <div className={`relative rounded-2xl border border-white/80 bg-white/92 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#131A2A]/92 ${moving ? "" : "radar-paused"}`}>
      <div className="overflow-x-auto rounded-2xl">
      <svg
        viewBox="0 0 960 580"
        role="group"
        aria-label="Interactive price change and relative volume Radar"
        className="w-full min-w-[620px]"
      >
        <defs>
          {QUADRANT_STYLE.map((q) => (
            <radialGradient id={`${id}-${q.key}`} key={q.key}>
              <stop offset="0%" stopColor={`var(--radar-${q.key})`} stopOpacity="0.06" />
              <stop offset="55%" stopColor={`var(--radar-${q.key})`} stopOpacity="0.22" />
              <stop offset="100%" stopColor={`var(--radar-${q.key})`} stopOpacity="0.8" />
            </radialGradient>
          ))}
          <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
        </defs>
        <rect x="70" y="75" width={split - 70} height="215" className="fill-emerald-500/[0.04]" />
        <rect
          x={split}
          y="75"
          width={900 - split}
          height="215"
          className="fill-cyan-500/[0.04]"
        />
        <rect
          x="70"
          y="290"
          width={split - 70}
          height="215"
          className="fill-slate-500/[0.03]"
        />
        <rect
          x={split}
          y="290"
          width={900 - split}
          height="215"
          className="fill-rose-500/[0.04]"
        />
        <g stroke="var(--border)" strokeOpacity="0.45">
          {[-0.75, -0.5, -0.25, 0.25, 0.5, 0.75].map((v) => (
            <path key={v} d={`M70 ${290 - v * 215}H900`} />
          ))}
        </g>
        <path
          d={`M70 290H900M${split} 75V505`}
          strokeWidth="1"
          className="stroke-slate-300/80 dark:stroke-slate-700/80"
        />
        <g className="fill-slate-500 dark:fill-slate-400" fontSize="11" fontWeight="500">
          <text x="76" y="284">← Lower Relative Volume</text>
          <text x="894" y="284" textAnchor="end">Higher Relative Volume →</text>
          <text x={split + 6} y="88">Price Momentum ↑</text>
          <text x={split + 6} y="500">↓</text>
        </g>
        <g fontSize="14" fontWeight="700">
          {[{name:"Steady Uptrend", x:86, y:58, tone:"drift"}, {name:"High-Conviction Expansion", x:Math.max(split + 17,340), y:58, tone:"expansion"}, {name:"Orderly Consolidation", x:86, y:531, tone:"consolidation"}, {name:"Heavy Selling Pressure", x:Math.max(split + 17,340), y:531, tone:"pressure"}].map((label,i) => <g key={label.name} role="button" tabIndex={0} aria-label={label.name} aria-expanded={quadrantHelp === i} aria-describedby={quadrantHelp === i ? `${id}-quadrant-help` : undefined} className="cursor-help focus-visible:outline-2 focus-visible:outline-ring" onPointerEnter={() => setQuadrantHelp(i)} onPointerLeave={() => { if (!helpPinned) setQuadrantHelp(null); }} onFocus={() => setQuadrantHelp(i)} onBlur={() => {setHelpPinned(false);setQuadrantHelp(null);}} onClick={() => {setHelpPinned(true);setQuadrantHelp(i);}} onKeyDown={(event) => {if(event.key === "Escape") {setHelpPinned(false);setQuadrantHelp(null);} if(event.key === "Enter" || event.key === " ") {event.preventDefault();setHelpPinned(true);setQuadrantHelp(i);}}}>
            <rect x={label.x-5} y={label.y-25} width="275" height="40" rx="6" fill="transparent" />
            <text x={label.x} y={label.y} fill={`var(--radar-${label.tone})`}>{label.name}</text>
          </g>)}
        </g>
        <g fill="var(--muted-foreground)" fontSize="12">
          <text x="480" y="570" textAnchor="middle">
            Relative participation · 1× baseline →
          </text>
          <text x="18" y="320" transform="rotate(-90 18 320)" textAnchor="middle">
            {window} price change (%) →
          </text>
          {[-1, -0.5, 0, 0.5, 1].map((v) => (
            <text key={v} x="58" y={294 - v * 215} textAnchor="end">
              {v > 0 ? "+" : ""}
              {(v * priceExtent).toFixed(0)}%
            </text>
          ))}
          {[0, 0.5, 1, 1.5, 2, volumeExtent]
            .filter((v, i, a) => a.indexOf(v) === i && v <= volumeExtent)
            .map((v) => (
              <text key={v} x={volumeX(v)} y="549" textAnchor="middle">
                {v}×
              </text>
            ))}
        </g>
        {[...nodes]
          .sort((a, b) => {
            const lift = (n: Node) =>
              n.point.code === selected ? 2 : n.point.code === hovered ? 1 : 0;
            return lift(a) - lift(b) || (b.r ?? 0) - (a.r ?? 0);
          })
          .map((node) => {
            const p = node.point;
            const active = p.code === selected;
            const researchMatch = researchMatches.includes(p.code);
            const highlighted = active || p.code === hovered;
            const compact = node.r < 24;
            const pct = `${p.change >= 0 ? "+" : ""}${p.change.toFixed(1)}%`;
            const label = p.code.length > 8 ? "SECTOR" : p.code;
            const labelSize = Math.max(7, Math.min(compact ? 11 : 13, (node.r * 2 * 0.92) / (label.length * 0.62)));
            const q = QUADRANT_STYLE[node.quadrant];
            if (!q) return null;
            const color = `var(--radar-${q.key})`;
            function finish(target: SVGGElement, cancelled = false) {
              const g = gesture.current;
              gesture.current = null;
              if (!g || g.code !== p.code) return;
              const dragLayer = target.querySelector<SVGGElement>(".radar-drag-layer");
              if (dragLayer) {
                dragLayer.style.transform = "translate(0px, 0px)";
                if (
                  isRadarDrag(g.distance) &&
                  !globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches
                ) {
                  dragLayer.animate(
                    [
                      { transform: `translate(${g.dx}px, ${g.dy}px)` },
                      { transform: "translate(0px, 0px)" },
                    ],
                    { duration: 650, easing: "cubic-bezier(.2,1.55,.45,1)" },
                  );
                }
              }
              if (!cancelled && !isRadarDrag(g.distance)) onSelect(p.code);
            }
            return (
              <g
                key={p.code}
                transform={`translate(${node.x ?? 0} ${node.y ?? 0})`}
                className="radar-bubble cursor-grab touch-none"
                role="button"
                data-code={p.code}
                tabIndex={0}
                aria-label={`Inspect ${p.name}`}
                aria-pressed={active}
                opacity={selected && !active && !researchMatch ? 0.25 : 1}
                onPointerEnter={() => setHovered(p.code)}
                onPointerLeave={() => setHovered((h) => (h === p.code ? null : h))}
                onFocus={() => setHovered(p.code)}
                onBlur={() => setHovered((h) => (h === p.code ? null : h))}
                onPointerDown={(e) => {
                  if (e.button !== 0) return;
                  gesture.current = {
                    code: p.code,
                    x: e.clientX,
                    y: e.clientY,
                    dx: 0,
                    dy: 0,
                    distance: 0,
                  };
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const layer = e.currentTarget.querySelector<SVGGElement>(".radar-drag-layer");
                  layer?.getAnimations().forEach((animation) => animation.cancel());
                }}
                onPointerMove={(e) => {
                  const g = gesture.current;
                  if (!g || g.code !== p.code) return;
                  const dx = e.clientX - g.x;
                  const dy = e.clientY - g.y;
                  g.distance = Math.max(g.distance, Math.hypot(dx, dy));
                  if (!isRadarDrag(g.distance)) return;
                  const matrix = e.currentTarget.ownerSVGElement?.getScreenCTM();
                  if (!matrix) return;
                  const scale = Math.hypot(matrix.a, matrix.b);
                  g.dx = dx / scale;
                  g.dy = dy / scale;
                  const layer = e.currentTarget.querySelector<SVGGElement>(".radar-drag-layer");
                  if (layer) layer.style.transform = `translate(${g.dx}px, ${g.dy}px)`;
                }}
                onPointerUp={(e) => {
                  finish(e.currentTarget);
                  if (e.currentTarget.hasPointerCapture(e.pointerId))
                    e.currentTarget.releasePointerCapture(e.pointerId);
                }}
                onPointerCancel={(e) => finish(e.currentTarget, true)}
                onLostPointerCapture={(e) => finish(e.currentTarget, true)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(p.code);
                  }
                }}
              >
                <title>
                  {`${p.name}: ${p.change.toFixed(2)}%, ${p.volume.toFixed(2)}× volume · ${q.name}`}
                </title>
                <g className="radar-drag-layer">
                  <g className="radar-bubble-motion">
                    {researchMatch ? <circle r={node.r + 8} fill="none" stroke="var(--tone-violet)" strokeWidth="3" pointerEvents="none" data-research-match={p.code}><title>{`${p.code} matches the selected research filter`}</title></circle> : null}
                    {active || held.includes(p.code) ? (
                      <circle
                        r={node.r + 4}
                        fill="none"
                        stroke={held.includes(p.code) ? "var(--primary)" : color}
                        strokeWidth="2"
                        className={held.includes(p.code) ? "radar-held-ring" : ""}
                      />
                    ) : null}
                    {highlighted ? (
                      <circle
                        r={node.r + 3}
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="5"
                        strokeOpacity="0.35"
                        filter={`url(#${id}-glow)`}
                      />
                    ) : null}
                    {highlighted ? (
                      <circle r={node.r + 3} fill="none" stroke="#10B981" strokeWidth="2.5" />
                    ) : null}
                    <circle r={node.r + 2.5} fill="none" stroke={color} strokeWidth="5" strokeOpacity="0.18" pointerEvents="none" />
                    <circle
                      r={node.r}
                      fill={`url(#${id}-${q.key})`}
                      stroke={color}
                      strokeWidth="2"
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline={compact ? "central" : undefined}
                      y={compact ? 0 : -2}
                      fontSize={labelSize}
                      fontWeight="700"
                      className="font-mono tabular-nums"
                      fill="var(--foreground)"
                      pointerEvents="none"
                    >
                      {label}
                    </text>
                    {compact ? null : (
                      <text
                        textAnchor="middle"
                        y="12"
                        fontSize="10.5"
                        fontWeight="600"
                        className="font-mono tabular-nums"
                        fill="var(--foreground)"
                        pointerEvents="none"
                      >
                        {pct}
                      </text>
                    )}
                    {compact && highlighted ? (
                      <g transform={`translate(0 ${-node.r - 16})`} pointerEvents="none">
                        <rect x="-24" y="-10" width="48" height="18" rx="5" className="fill-slate-900 dark:fill-white" />
                        <text textAnchor="middle" y="3" fontSize="10" fontWeight="700" className="fill-white font-mono tabular-nums dark:fill-slate-900">
                          {pct}
                        </text>
                      </g>
                    ) : null}
                  </g>
                </g>
              </g>
            );
          })}
      </svg>
      </div>
      {quadrantHelp !== null ? <div id={`${id}-quadrant-help`} role="tooltip" className="pointer-events-none absolute z-20 max-w-[280px] rounded-xl border bg-popover p-4 text-sm leading-relaxed text-popover-foreground shadow-lg" style={{left: quadrantHelp % 2 ? "min(52%, calc(100% - 296px))" : "min(9%, calc(100% - 296px))", top: quadrantHelp < 2 ? "12%" : "72%"}}>{QUADRANT_NARRATIVES[quadrantHelp]}</div> : null}
    </div>
  );
}
