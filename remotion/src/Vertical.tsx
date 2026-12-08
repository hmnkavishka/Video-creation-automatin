import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Plan, Scene, ThumbSpec } from "./types";
import { fonts, palette as P } from "./style";
import { SceneView } from "./components/SceneView";
import { Captions, OnScreenText } from "./components/Texts";
import { Room } from "./components/Room";
import { Character } from "./components/Character";
import { PropItem } from "./components/Props";

// 1080x1920 layout for TikTok / Shorts / Reels.
//  0-160     TikTok top UI (kept empty)
//  170-400   hook text (pinned)
//  420-1500  the 16:9 scene, cropped to 1080x1080 around what matters
//  ~1380     captions
//  1500-1920 dark band under TikTok's caption / buttons
const WIN_TOP = 420;
const WIN = 1080;
const SRC_W = 1920;

const focusX = (items: { x: number; toX?: number }[]) => {
  if (!items.length) return 0.5;
  return items.reduce((a, c) => a + (c.toX !== undefined ? (c.x + c.toX) / 2 : c.x), 0) / items.length;
};

const cropLeft = (fx: number) => Math.min(0, Math.max(WIN - SRC_W, WIN / 2 - fx * SRC_W));

const sceneFocus = (s: Scene) => {
  const chars = s.characters ?? [];
  if (chars.length) return focusX(chars);
  const props = s.props ?? [];
  if (props.length) return focusX(props);
  return 0.5;
};

const HookText: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      top: 170,
      left: 60,
      right: 60,
      height: 230,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      fontFamily: fonts.display,
      fontSize: text.length > 34 ? 76 : 92,
      lineHeight: 1.02,
      color: "#fff",
      textTransform: "uppercase",
      textShadow: `0 6px 0 #000, 0 0 30px ${P.accent}66`,
    }}
  >
    {text}
  </div>
);

export const Vertical: React.FC<Plan> = (plan) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const scenes = [...plan.scenes].sort((a, b) => a.start - b.start);
  let active = scenes[0];
  for (const s of scenes) if (s.start <= t + 1e-6) active = s;
  const left = active ? cropLeft(sceneFocus(active)) : 0;
  const allSfx = scenes.flatMap((s) => s.sfx ?? []);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0f1d" }}>
      <HookText text={plan.hook ?? plan.title} />

      <div style={{ position: "absolute", top: WIN_TOP, left: 0, width: WIN, height: WIN, overflow: "hidden", borderRadius: 8 }}>
        <div style={{ position: "absolute", left, top: 0, width: SRC_W, height: 1080 }}>
          {active && <SceneView key={`${active.start}`} scene={active} plan={plan} hideText />}
        </div>
        {/* on-screen text re-placed inside the visible window */}
        {active &&
          (active.text ?? []).map((tx, i) => {
            const x = Math.min(0.82, Math.max(0.18, (tx.x ?? 0.5) * SRC_W + left) / WIN);
            return (
              <OnScreenText
                key={i}
                spec={{ ...tx, x: Math.min(0.82, Math.max(0.18, x)), y: Math.min(0.62, tx.y ?? 0.3) }}
                appearFrame={Math.round((tx.at ?? active.start) * fps)}
                endFrame={Math.round(active.end * fps)}
              />
            );
          })}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,0.5) 100%)" }} />
      </div>

      {plan.captions !== false && plan.words && <Captions words={plan.words} bottom={470} fontSize={66} maxWords={4} />}

      {plan.audio && <Audio src={staticFile(plan.audio)} />}
      {plan.music && <Audio src={staticFile(plan.music.src)} volume={plan.music.volume ?? 0.12} loop />}
      {allSfx.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} durationInFrames={fps * 4} layout="none">
          <Audio src={staticFile(`sfx/${s.name}.mp3`)} volume={s.volume ?? 0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

// 1080x1920 cover image (TikTok cover / Shorts thumbnail). Same ThumbSpec as Thumbnail.
export const Cover: React.FC<ThumbSpec> = (spec) => {
  const left = cropLeft(focusX(spec.characters ?? []));
  const accent = spec.accent ?? P.accent;
  const words = spec.text.split(/\s+/).slice(0, 3).join(" ");
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0f1d" }}>
      <div style={{ position: "absolute", top: 560, left: 0, width: WIN, height: WIN, overflow: "hidden" }}>
        <svg style={{ position: "absolute", left }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <radialGradient id="cglow">
              <stop offset="0" stopColor={accent} stopOpacity={0.55} />
              <stop offset="1" stopColor={accent} stopOpacity={0} />
            </radialGradient>
          </defs>
          <Room setting={spec.setting} time={spec.time ?? "night"} />
          {spec.time !== "day" && <rect width={1920} height={1080} fill={P.navy} opacity={0.35} style={{ mixBlendMode: "multiply" }} />}
          {(spec.characters ?? []).map((c, i) => (
            <circle key={`g${i}`} cx={c.x * 1920} cy={700} r={520} fill="url(#cglow)" style={{ mixBlendMode: "screen" }} />
          ))}
          {(spec.props ?? []).map((p, i) => (
            <PropItem key={i} spec={p} appearFrame={-30} />
          ))}
          {(spec.characters ?? []).map((c, i) => (
            <Character key={i} spec={{ ...c, action: c.action === "lie" ? "lie" : "idle" }} sceneStartFrame={-60} sceneEndFrame={60} cast={spec.castColors} />
          ))}
        </svg>
      </div>
      <div
        style={{
          position: "absolute",
          top: 190,
          left: 50,
          right: 50,
          height: 350,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          fontFamily: fonts.display,
          fontSize: 170,
          lineHeight: 0.95,
          color: spec.textColor ?? "#fff",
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
