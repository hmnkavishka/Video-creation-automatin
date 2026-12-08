import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { TextSpec, Word } from "../types";
import { fonts, LETTERBOX, palette as P } from "../style";

export const OnScreenText: React.FC<{ spec: TextSpec; appearFrame: number; endFrame: number }> = ({ spec, appearFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - appearFrame;
  if (local < 0) return null;
  const s = spring({ frame: local, fps, config: { damping: 13, stiffness: 170 } });
  const out = interpolate(frame, [endFrame - 6, endFrame], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const style = spec.style ?? "speech";
  const x = (spec.x ?? 0.5) * 100;
  const y = (spec.y ?? 0.3) * 100;

  let text = spec.text;
  if (style === "counter") {
    const from = parseFloat(spec.text.replace(/[^0-9.-]/g, "")) || 0;
    const to = spec.to ?? from;
    const v = interpolate(local, [0, fps * 1.2], [from, to], { extrapolateRight: "clamp" });
    const prefix = spec.text.match(/^[^0-9-]*/)?.[0] ?? "";
    text = prefix + Math.round(v).toLocaleString("en-US");
  }

  const base: React.CSSProperties = {
    position: "absolute",
    left: `${x}%`,
    top: `${y}%`,
    transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * s})`,
    opacity: s * out,
    textAlign: "center",
    whiteSpace: "pre-wrap",
    maxWidth: "80%",
  };

  const styles: Record<string, React.CSSProperties> = {
    speech: { fontFamily: fonts.hand, fontSize: 92, color: spec.color ?? "#ffffff", fontWeight: 700, textShadow: "0 4px 18px rgba(0,0,0,0.55)" },
    title: { fontFamily: fonts.display, fontSize: 120, color: spec.color ?? P.accent, letterSpacing: 2, textTransform: "uppercase", textShadow: "0 6px 0 #000, 0 10px 30px rgba(0,0,0,0.6)" },
    big: { fontFamily: fonts.display, fontSize: 200, color: spec.color ?? "#ffffff", textTransform: "uppercase", textShadow: "0 8px 0 #000, 0 14px 40px rgba(0,0,0,0.7)" },
    label: { fontFamily: fonts.ui, fontSize: 44, fontWeight: 800, color: P.ink, background: spec.color ?? P.paper, padding: "10px 26px", borderRadius: 14 },
    counter: { fontFamily: fonts.display, fontSize: 180, color: spec.color ?? P.accent, textShadow: "0 8px 0 #000" },
  };

  return <div style={{ ...base, ...styles[style] }}>{text}</div>;
};

// Bottom captions: groups words into short phrases, highlights the active word.
export const Captions: React.FC<{ words: Word[]; bottom?: number; fontSize?: number; maxWords?: number }> = ({ words, bottom, fontSize, maxWords = 5 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (!words.length) return null;

  // build phrases of up to 5 words, breaking on punctuation
  const phrases: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= maxWords || /[.!?,;:]$/.test(w.word)) {
      phrases.push(cur);
      cur = [];
    }
  }
  if (cur.length) phrases.push(cur);

  const phrase = phrases.find((p, i) => {
    const next = phrases[i + 1];
    return t >= p[0].start - 0.05 && t < (next ? next[0].start - 0.05 : p[p.length - 1].end + 0.6);
  });
  if (!phrase) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: bottom ?? LETTERBOX + 46,
        padding: "0 60px",
        boxSizing: "border-box",
        width: "100%",
        textAlign: "center",
        fontFamily: fonts.ui,
        fontWeight: 800,
        fontSize: fontSize ?? 54,
        letterSpacing: 0.5,
      }}
    >
      {phrase.map((w, i) => {
        const active = t >= w.start && t < w.end + 0.08;
        return (
          <span
            key={i}
            style={{
              color: active ? P.accent : "#ffffff",
              textShadow: "0 3px 0 #000, 0 0 16px rgba(0,0,0,0.8)",
              marginRight: 16,
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};
