import { useId, useMemo, useRef } from "react";
import { forceCollide, forceSimulation, forceX, forceY, type SimulationNodeDatum } from "d3-force";
import { type RadarPoint } from "@/lib/demo-radar";
import { quadrantIndex, QUADRANT_STYLE } from "@/lib/radar-view-data";
import { radarRadius, isRadarDrag, type RadarSize, type RadarWindow } from "@/lib/conviction-radar";

type Props = {
  points: RadarPoint[];
  selected: string;
  onSelect: (code: string) => void;
  held?: string[];
  moving?: boolean;
  sizeBy?: RadarSize;
  sizeValues?: Record<string, number | undefined>;
  window?: RadarWindow;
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
  sizeBy = "cap",
  sizeValues = {},
  window = "1D",
}: Props) {
  const id = useId().replace(/:/g, "");
  const gesture = useRef<Gesture | null>(null);
  const priceExtent = Math.max(4, Math.ceil(Math.max(...points.map((p) => Math.abs(p.change)), 0)));
  const volumeExtent = Math.max(2.5, Math.ceil(Math.max(...points.map((p) => p.volume), 0)));
  const split = 402;
  const volumeX = (value: number) =>
    value <= 1 ? 70 + value * 332 : 402 + ((value - 1) / (volumeExtent - 1)) * 498;
  const nodes = useMemo(() => {
    const maxSize = Math.max(...Object.values(sizeValues).map((value) => value ?? 0), 0);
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
        r: radarRadius(sizeBy, sizeValues[point.code], maxSize),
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
  }, [points, sizeBy, sizeValues, priceExtent, volumeExtent, split]);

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
        <rect x="70" y="75" width={split - 70} height="215" fill="var(--radar-drift-soft)" />
        <rect
          x={split}
          y="75"
          width={900 - split}
          height="215"
          fill="var(--radar-expansion-soft)"
        />
        <rect
          x="70"
          y="290"
          width={split - 70}
          height="215"
          fill="var(--radar-consolidation-soft)"
        />
        <rect
          x={split}
          y="290"
          width={900 - split}
          height="215"
          fill="var(--radar-pressure-soft)"
        />
        <g stroke="var(--border)">
          {[-0.75, -0.5, -0.25, 0.25, 0.5, 0.75].map((v) => (
            <path key={v} d={`M70 ${290 - v * 215}H900`} />
          ))}
        </g>
        <path
          d={`M70 290H900M${split} 75V505`}
          stroke="var(--muted-foreground)"
          strokeDasharray="5 5"
        />
        <g fontSize="14" fontWeight="700">
          <text x="86" y="58" fill="var(--radar-drift)">
            Steady Uptrend
          </text>
          <text x={Math.max(split + 17, 340)} y="58" fill="var(--radar-expansion)">
            High-Conviction Expansion
          </text>
          <text x="86" y="531" fill="var(--radar-consolidation)">
            Orderly Consolidation
          </text>
          <text x={Math.max(split + 17, 340)} y="531" fill="var(--radar-pressure)">
            Heavy Selling Pressure
          </text>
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
        {nodes.map((node) => {
          const q = QUADRANT_STYLE[node.quadrant];
          if (!q) return null;
          return (
            <g key={node.point.code} opacity={selected && node.point.code !== selected ? 0.25 : 1}>
              <path
                d={`M${node.anchorX} ${node.anchorY}L${node.x ?? 0} ${node.y ?? 0}`}
                stroke={`var(--radar-${q.key})`}
                opacity="0.25"
              />
              <circle cx={node.anchorX} cy={node.anchorY} r="2.5" fill={`var(--radar-${q.key})`} />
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
                opacity={selected && !active ? 0.25 : 1}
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
                  {p.name}: {p.change.toFixed(2)}%, {p.volume.toFixed(2)}× volume · {q.name}
                </title>
                <g className="radar-drag-layer">
                  <g className="radar-bubble-motion">
                    {active || held.includes(p.code) ? (
                      <circle
                        r={node.r + 4}
                        fill="none"
                        stroke={held.includes(p.code) ? "var(--primary)" : color}
                        strokeWidth="2"
                        className={held.includes(p.code) ? "radar-held-ring" : ""}
                      />
                    ) : null}
                    <circle
                      r={node.r}
                      fill={`url(#${id}-${q.key})`}
                      stroke={color}
                      strokeWidth={active ? 2.5 : 1.5}
                    />
                    <text
                      textAnchor="middle"
                      y="-5"
                      fontSize={p.code.length > 5 ? 12 : 15}
                      fontWeight="700"
                      fill="var(--foreground)"
                      pointerEvents="none"
                    >
                      {p.code.length > 8 ? "SECTOR" : p.code}
                    </text>
                    <text
                      textAnchor="middle"
                      y="15"
                      fontSize="12"
                      fontWeight="600"
                      fill="var(--foreground)"
                      pointerEvents="none"
                    >
                      {p.change >= 0 ? "+" : ""}
                      {p.change.toFixed(1)}%
                    </text>
                  </g>
                </g>
              </g>
            );
          })}
      </svg>
    </div>
  );
}
