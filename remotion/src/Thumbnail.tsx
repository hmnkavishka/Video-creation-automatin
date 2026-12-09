import React from "react";
import { AbsoluteFill } from "remotion";
import "@fontsource/montserrat/900.css";
import { ThumbSpec } from "./types";
import { palette as P } from "./style";
import { Room } from "./components/Room";
import { Character } from "./components/Character";
import { PropItem } from "./components/Props";

// Channel thumbnail style ("punchy"): huge chunky tilted text in 2–4 stacked
// lines (white + one yellow highlight line), thick dark outline + drop shadow,
// yellow burst lines, softly blurred background, big sharp close-up character.
// 1280x720 still; the scene is drawn in 1920x1080 coords and scaled down.

const YELLOW = "#ffe11a";
const OUTLINE = "#1b1530";

type Line = { text: string; hi: boolean };

// "JUST\n*5 MORE*\nMINUTES" → explicit lines, *…* = yellow.
// Plain text → auto-split into short lines; the line with a number (or the middle one) is yellow.
export const toLines = (raw: string): Line[] => {
  const clean = raw.replace(/["“”]/g, "").trim().toUpperCase();
  if (clean.includes("\n") || clean.includes("*")) {
    return clean.split("\n").map((l) => ({ text: l.replace(/\*/g, "").trim(), hi: /\*/.test(l) })).filter((l) => l.text);
  }
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    // keep short words (numbers, "A", "MY") attached to the next word
    if (cur && next.length > 9 && !/^\S{1,2}$/.test(cur.split(" ").pop() ?? "")) {
      lines.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  let hiIdx = lines.findIndex((l) => /\d/.test(l));
  if (hiIdx < 0) hiIdx = lines.length > 2 ? 1 : lines.length - 1;
  return lines.map((t, i) => ({ text: t, hi: i === hiIdx }));
};

const Burst: React.FC<{ mirror: boolean }> = ({ mirror }) => (
  <svg width={150} height={150} viewBox="0 0 150 150" style={{ transform: mirror ? "scaleX(-1)" : undefined }}>
    <g stroke={YELLOW} strokeLinecap="round" fill="none">
      <path d="M 92 108 L 34 64" strokeWidth={17} />
      <path d="M 112 84 L 86 14" strokeWidth={17} />
      <path d="M 68 122 L 14 116" strokeWidth={14} />
    </g>
  </svg>
);

export const Thumbnail: React.FC<ThumbSpec> = (spec) => {
  const pos = spec.textPos === "right" ? "right" : "left";
  const lines = toLines(spec.text);
  const longest = Math.max(...lines.map((l) => l.text.length));
  // fit the block into ~56% of the width, 3 lines ≈ 70% of the height
  const fontSize = Math.min(185, Math.floor(800 / Math.max(4, longest * 0.74)), Math.floor(600 / (lines.length * 0.98)));
  const night = spec.time !== "day";
  const accent = spec.accent ?? P.lampAmber;
  const blur = spec.blur ?? 6;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* background: the room, softly out of focus */}
      <AbsoluteFill style={{ filter: `blur(${blur}px) brightness(0.92)`, transform: "scale(1.04)" }}>
        <div style={{ transform: "scale(0.6667)", transformOrigin: "0 0", width: 1920, height: 1080 }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <defs>
              <radialGradient id="tlamp">
                <stop offset="0" stopColor={accent} stopOpacity={0.7} />
                <stop offset="1" stopColor={accent} stopOpacity={0} />
              </radialGradient>
            </defs>
            <Room setting={spec.setting} time={spec.time ?? "night"} />
            {(spec.props ?? []).map((p, i) => (
              <PropItem key={i} spec={p} appearFrame={-90} />
            ))}
            {night && <rect width={1920} height={1080} fill={P.navy} opacity={0.3} style={{ mixBlendMode: "multiply" }} />}
            {(spec.props ?? [])
              .filter((p) => p.type === "lamp" || p.glow)
              .map((p, i) => (
                <circle key={`l${i}`} cx={p.x * 1920} cy={p.y * 1080 - 120} r={420} fill="url(#tlamp)" style={{ mixBlendMode: "screen" }} />
              ))}
          </svg>
        </div>
      </AbsoluteFill>

      {/* foreground: sharp close-up character(s) + any front props */}
      <AbsoluteFill>
        <div style={{ transform: "scale(0.6667)", transformOrigin: "0 0", width: 1920, height: 1080 }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            {(spec.frontProps ?? []).map((p, i) => (
              <PropItem key={i} spec={p} appearFrame={-90} />
            ))}
            {(spec.characters ?? []).map((c, i) => (
              <Character key={i} spec={{ ...c, action: c.action === "lie" ? "lie" : "idle" }} sceneStartFrame={-60} sceneEndFrame={60} cast={spec.castColors} />
            ))}
          </svg>
        </div>
      </AbsoluteFill>

      {/* darken the text side so the words pop */}
      <AbsoluteFill
        style={{
          background:
            pos === "left"
              ? "linear-gradient(90deg, rgba(5,8,25,0.55) 0%, rgba(5,8,25,0.25) 45%, rgba(0,0,0,0) 65%)"
              : "linear-gradient(270deg, rgba(5,8,25,0.55) 0%, rgba(5,8,25,0.25) 45%, rgba(0,0,0,0) 65%)",
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)" }} />

      {/* title block */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          [pos]: 80,
          transform: `translateY(-52%) rotate(${pos === "left" ? -5 : 5}deg)`,
          transformOrigin: pos === "left" ? "left center" : "right center",
          textAlign: "center",
          fontFamily: "Montserrat, 'Arial Black', sans-serif",
          fontWeight: 900,
          fontSize,
          lineHeight: 0.98,
          letterSpacing: -1,
        }}
      >
        {spec.burst !== false && (
          <div style={{ position: "absolute", top: -Math.min(fontSize * 0.62, 95), [pos]: -Math.min(fontSize * 0.9, 75) }}>
            <Burst mirror={pos === "right"} />
          </div>
        )}
        {lines.map((l, i) => (
          <div
            key={i}
            style={{
              color: l.hi ? YELLOW : "#ffffff",
              WebkitTextStroke: `${Math.round(fontSize * 0.09)}px ${OUTLINE}`,
              paintOrder: "stroke fill",
              textShadow: `0 ${Math.round(fontSize * 0.07)}px 0 ${OUTLINE}, 0 ${Math.round(fontSize * 0.1)}px ${Math.round(fontSize * 0.18)}px rgba(0,0,0,0.55)`,
              whiteSpace: "nowrap",
            }}
          >
            {l.text}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
