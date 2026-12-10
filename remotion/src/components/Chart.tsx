import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ChartSpec } from "../types";
import { fonts, H, palette as P, W } from "../style";

// Blue Hour data charts: a dark screen-like panel glowing cool blue, flat bars and
// lines (no outlines), Anton numbers, Inter labels. Everything animates in on its word.

const colorOf = (c: string | undefined, fallback: string) =>
  c === "warm" ? P.lampAmber : c === "cool" ? P.cool : c === "accent" ? P.accent : c === "danger" ? P.danger : c === "green" ? "#5cbf6a" : c ?? fallback;

export const Chart: React.FC<{ spec: ChartSpec; sceneStart: number }> = ({ spec, sceneStart }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = (sec?: number) => Math.round((sec ?? spec.at ?? sceneStart) * fps);
  const appear = f(spec.at);
  const local = frame - appear;
  if (local < 0) return null;
  const s = spring({ frame: local, fps, config: { damping: 16, stiffness: 140 } });

  const bx = (spec.x ?? 0.1) * W;
  const by = (spec.y ?? 0.13) * H;
  const bw = (spec.w ?? 0.8) * W;
  const bh = (spec.h ?? 0.64) * H;
  const pad = 60;
  const titleH = spec.title ? 84 : 20;
  // plot area
  const px = bx + pad + (spec.type === "line" ? 70 : 0);
  const py = by + titleH + 30;
  const pw = bw - pad * 2 - (spec.type === "line" ? 70 : 0) - (spec.type === "line" ? 150 : 0);
  const ph = bh - titleH - 30 - 112;

  const panel = (
    <g opacity={s} transform={`translate(${bx + bw / 2} ${by + bh / 2}) scale(${0.92 + 0.08 * s}) translate(${-(bx + bw / 2)} ${-(by + bh / 2)})`}>
      <rect x={bx - 40} y={by - 40} width={bw + 80} height={bh + 80} rx={60} fill={P.cool} opacity={0.12} />
      <rect x={bx} y={by} width={bw} height={bh} rx={28} fill="#151c36" opacity={0.94} />
      <rect x={bx} y={by} width={bw} height={bh * 0.5} rx={28} fill="#ffffff" opacity={0.025} />
      {spec.title && (
        <text x={bx + bw / 2} y={by + 70} textAnchor="middle" fontFamily={fonts.ui} fontWeight={800} fontSize={40} fill="#dfe6ff" letterSpacing={1}>
          {spec.title}
        </text>
      )}
      {spec.note && (
        <text x={bx + bw - 30} y={by + bh - 16} textAnchor="end" fontFamily={fonts.ui} fontWeight={800} fontSize={20} fill="#8f9bc4" opacity={0.8}>
          {spec.note}
        </text>
      )}
    </g>
  );

  let body: React.ReactNode = null;

  if (spec.type === "bars" && spec.bars) {
    const n = spec.bars.length;
    const max = spec.max ?? Math.max(...spec.bars.map((b) => b.value)) * 1.15;
    const slot = pw / n;
    const barW = Math.min(260, slot * 0.55);
    const baseY = py + ph;
    body = (
      <g>
        <rect x={px} y={baseY} width={pw} height={4} fill="#ffffff" opacity={0.18} />
        {spec.bars.map((b, i) => {
          const bl = frame - f(b.at ?? spec.at);
          if (bl < 0) return null;
          const g = spring({ frame: bl, fps, config: { damping: 18, stiffness: 90 } });
          const hgt = (b.value / max) * ph * g;
          const cx = px + slot * (i + 0.5);
          const col = colorOf(b.color, i ? P.cool : P.lampAmber);
          const num = b.display ?? `${(b.value * g).toFixed(b.decimals ?? 1)}${b.suffix ?? "%"}`;
          return (
            <g key={i}>
              <rect x={cx - barW / 2 - 30} y={baseY - hgt - 30} width={barW + 60} height={hgt + 30} rx={30} fill={col} opacity={0.12} />
              <rect x={cx - barW / 2} y={baseY - hgt} width={barW} height={hgt} rx={14} fill={col} />
              <rect x={cx - barW / 2} y={baseY - hgt} width={barW * 0.22} height={hgt} rx={10} fill="#ffffff" opacity={0.12} />
              <text x={cx} y={baseY - hgt - 26} textAnchor="middle" fontFamily={fonts.display} fontSize={96} fill="#ffffff" opacity={g}>
                {b.prefix ?? (b.value > 0 && !b.display ? "+" : "")}{num}
              </text>
              <text x={cx} y={baseY + 62} textAnchor="middle" fontFamily={fonts.ui} fontWeight={800} fontSize={44} fill={col}>
                {b.label}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  if (spec.type === "line" && spec.series) {
    const [x0, x1] = spec.xRange ?? [0, 1];
    const [y0, y1] = spec.yRange ?? [0, 1];
    const X = (v: number) => px + ((v - x0) / (x1 - x0)) * pw;
    const Y = (v: number) => py + ph - ((v - y0) / (y1 - y0)) * ph;
    body = (
      <g>
        {(spec.yTicks ?? []).map((t, i) => (
          <g key={i}>
            <rect x={px} y={Y(t)} width={pw} height={2} fill="#ffffff" opacity={0.08} />
            <text x={px - 18} y={Y(t) + 12} textAnchor="end" fontFamily={fonts.ui} fontWeight={800} fontSize={28} fill="#8f9bc4">
              {(spec.yPrefix ?? "") + t.toLocaleString("en-US") + (spec.ySuffix ?? "")}
            </text>
          </g>
        ))}
        {spec.baseline !== undefined && <rect x={px} y={Y(spec.baseline) - 2} width={pw} height={4} fill={P.accent} opacity={0.5} />}
        {(spec.xLabels ?? []).map((l, i) => (
          <text key={i} x={X(l.x)} y={py + ph + 52} textAnchor="middle" fontFamily={fonts.ui} fontWeight={800} fontSize={30} fill="#8f9bc4">
            {l.label}
          </text>
        ))}
        {spec.series.map((sr, i) => {
          const sl = frame - f(sr.at ?? spec.at);
          if (sl < 0) return null;
          const prog = interpolate(sl, [0, (sr.drawSec ?? 2) * fps], [0, 1], { extrapolateRight: "clamp" });
          const pts = sr.points.map(([a, b]) => [X(a), Y(b)] as [number, number]);
          // cumulative length -> partial polyline
          const seg = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]));
          const total = seg.reduce((a, b) => a + b, 0);
          let left = total * prog;
          const drawn: [number, number][] = [pts[0]];
          for (let k = 0; k < seg.length && left > 0; k++) {
            const r = Math.min(1, left / seg[k]);
            drawn.push([pts[k][0] + (pts[k + 1][0] - pts[k][0]) * r, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * r]);
            left -= seg[k];
          }
          const d = drawn.map((p, k) => `${k ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
          const col = colorOf(sr.color, i ? P.cool : P.lampAmber);
          const tip = drawn[drawn.length - 1];
          return (
            <g key={i}>
              <path d={d} stroke={col} strokeOpacity={0.18} strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <path d={d} stroke={col} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={tip[0]} cy={tip[1]} r={13} fill={col} />
              {prog >= 1 && sr.label && (
                <text x={tip[0] + 26} y={tip[1] + 12} fontFamily={fonts.ui} fontWeight={800} fontSize={34} fill={col}>
                  {sr.label}
                </text>
              )}
            </g>
          );
        })}
        {(spec.marks ?? []).map((m, i) => {
          const ml = frame - f(m.at ?? spec.at);
          if (ml < 0) return null;
          const g = spring({ frame: ml, fps, config: { damping: 12, stiffness: 180 } });
          const col = colorOf(m.color, "#ffffff");
          const above = m.below ? 1 : -1;
          return (
            <g key={i} opacity={g}>
              <circle cx={X(m.x)} cy={Y(m.y)} r={18 * g} fill={col} />
              <circle cx={X(m.x)} cy={Y(m.y)} r={34 * g} fill={col} opacity={0.2} />
              <text x={X(m.x) + (m.dx ?? 0)} y={Y(m.y) + above * 46 + (above > 0 ? 34 : 0)} textAnchor="middle" fontFamily={fonts.display} fontSize={m.size ?? 64} fill={col}
                style={{ paintOrder: "stroke" }} stroke="#151c36" strokeWidth={10}>
                {m.label}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  if (spec.type === "formula" && spec.lines) {
    const n = spec.lines.length;
    const gap = ph / Math.max(1, n);
    body = (
      <g>
        {spec.lines.map((ln, i) => {
          const ll = frame - f(ln.at ?? spec.at);
          if (ll < 0) return null;
          const g = spring({ frame: ll, fps, config: { damping: 13, stiffness: 170 } });
          const cy = py + gap * (i + 0.5) + (ln.size ?? 80) * 0.35;
          return (
            <text key={i} x={bx + bw / 2} y={cy} textAnchor="middle" fontFamily={ln.font === "display" ? fonts.display : fonts.ui} fontWeight={800}
              fontSize={(ln.size ?? 80) * (0.7 + 0.3 * g)} fill={colorOf(ln.color, "#ffffff")} opacity={g} letterSpacing={1}>
              {ln.text}
            </text>
          );
        })}
      </g>
    );
  }

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      {panel}
      <g opacity={s}>{body}</g>
    </svg>
  );
};
