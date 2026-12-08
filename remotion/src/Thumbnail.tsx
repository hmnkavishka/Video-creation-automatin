import React from "react";
import { AbsoluteFill } from "remotion";
import { ThumbSpec } from "./types";
import { fonts, palette as P } from "./style";
import { Room } from "./components/Room";
import { Character } from "./components/Character";
import { PropItem } from "./components/Props";

// 1280x720 still. The scene is drawn in the 1920x1080 space and scaled down,
// characters are big (scale ~1.6-2.2), text is max 3 words, huge, high contrast.
export const Thumbnail: React.FC<ThumbSpec> = (spec) => {
  const pos = spec.textPos ?? "left";
  const accent = spec.accent ?? P.accent;
  const words = spec.text.split(/\s+/).slice(0, 3).join(" ");
  const night = spec.time !== "day";

  const textBox: React.CSSProperties =
    pos === "top"
      ? { top: 30, left: 0, right: 0, textAlign: "center" }
      : pos === "right"
        ? { top: 60, right: 40, width: 620, textAlign: "right" }
        : { top: 60, left: 40, width: 620, textAlign: "left" };

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: "scale(0.6667)", transformOrigin: "0 0", width: 1920, height: 1080 }}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <radialGradient id="tglow">
              <stop offset="0" stopColor={accent} stopOpacity={0.55} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </radialGradient>
          </defs>
          <Room setting={spec.setting} time={spec.time ?? "night"} />
          {night && <rect width={1920} height={1080} fill={P.navy} opacity={0.35} style={{ mixBlendMode: "multiply" }} />}
          {(spec.characters ?? []).map((c, i) => (
            <circle key={`g${i}`} cx={c.x * 1920} cy={700} r={520} fill="url(#tglow)" style={{ mixBlendMode: "screen" }} />
          ))}
          {(spec.props ?? []).map((p, i) => (
            <PropItem key={i} spec={p} appearFrame={-30} />
          ))}
          {(spec.characters ?? []).map((c, i) => (
            <Character key={i} spec={{ ...c, action: "idle" }} sceneStartFrame={-60} sceneEndFrame={60} cast={spec.castColors} />
          ))}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,0.6) 100%)" }} />
      <div
        style={{
          position: "absolute",
          ...textBox,
          fontFamily: fonts.display,
          fontSize: words.length > 12 ? 118 : 150,
          lineHeight: 0.95,
          color: spec.textColor ?? "#ffffff",
          textTransform: "uppercase",
          WebkitTextStroke: "6px #000",
          paintOrder: "stroke fill",
          textShadow: `0 8px 0 #000, 0 0 40px ${accent}`,
        }}
      >
        {words}
      </div>
    </AbsoluteFill>
  );
};
