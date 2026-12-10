import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Plan, Scene } from "../types";
import { H, palette as P, W } from "../style";
import { Room } from "./Room";
import { Character } from "./Character";
import { PropItem } from "./Props";
import { OnScreenText } from "./Texts";
import { Chart } from "./Chart";

// Where each setting's built-in light sources sit (x, y, radius, color).
const builtInLights: Record<string, [number, number, number, string][]> = {
  kitchen: [[940, 335, 520, "cool"]],
  bedroom: [[1390, 330, 420, "cool"]],
  livingroom: [[460, 330, 440, "cool"]],
  office: [[390, 310, 380, "cool"], [950, 310, 380, "cool"], [1510, 310, 380, "cool"], [960, 560, 260, "cool"]],
  classroom: [[960, 360, 520, "cool"]],
  street: [[1567, 330, 520, "warm"]],
  sky: [[1500, 260, 420, "cool"]],
  forest: [],
  space: [],
  void: [],
  "future-city": [[990, 360, 420, "cool"]],
};

const propLight: Record<string, string> = { lamp: "warm", tv: "cool", phone: "cool", lightbulb: "warm" };

export const SceneView: React.FC<{ scene: Scene; plan: Plan; hideText?: boolean }> = ({ scene, plan, hideText }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startF = Math.round(scene.start * fps);
  const endF = Math.round(scene.end * fps);
  const local = frame - startF;
  const len = Math.max(1, endF - startF);
  const time = scene.time ?? "night";
  const effects = scene.effects ?? [];

  const cam = scene.camera ?? {};
  const zoom = interpolate(local, [0, len], [cam.zoomFrom ?? 1, cam.zoomTo ?? 1.04], { extrapolateRight: "clamp" });
  const panX = interpolate(local, [0, len], [0, (cam.panX ?? 0) * W], { extrapolateRight: "clamp" });
  const panY = interpolate(local, [0, len], [0, (cam.panY ?? 0) * H], { extrapolateRight: "clamp" });
  const shake = effects.includes("shake") && local < fps * 0.6 ? Math.sin(local * 2.7) * 14 * (1 - local / (fps * 0.6)) : 0;

  const night = time !== "day";
  const lights = [
    ...(builtInLights[scene.setting] ?? []),
    ...(scene.props ?? [])
      .filter((p) => propLight[p.type])
      .map((p) => [p.x * W, p.y * H - 100, 360, propLight[p.type]] as [number, number, number, string]),
  ];
  const flicker = 0.92 + 0.08 * Math.sin(frame / 7) * Math.sin(frame / 13);

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: P.ink }}>
      <AbsoluteFill
        style={{
          transform: `translate(${-panX + shake}px, ${-panY}px) scale(${zoom})`,
          transformOrigin: "50% 60%",
          filter: effects.includes("blur-in") ? `blur(${interpolate(local, [0, 10], [12, 0], { extrapolateRight: "clamp" })}px)` : undefined,
        }}
      >
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <radialGradient id="warm">
              <stop offset="0" stopColor={P.lampAmber} stopOpacity={0.55} />
              <stop offset="1" stopColor={P.lampAmber} stopOpacity={0} />
            </radialGradient>
            <radialGradient id="cool">
              <stop offset="0" stopColor={P.cool} stopOpacity={0.4} />
              <stop offset="1" stopColor={P.cool} stopOpacity={0} />
            </radialGradient>
          </defs>
          <Room setting={scene.setting} time={time} />
          {(scene.props ?? []).map((p, i) => (
            <PropItem key={i} spec={p} appearFrame={Math.round((p.at ?? scene.start) * fps)} />
          ))}
          {(scene.characters ?? []).map((c, i) => (
            <Character key={i} spec={c} sceneStartFrame={startF} sceneEndFrame={endF} cast={plan.castColors} />
          ))}
          {/* blue-hour grade */}
          {night && <rect x={0} y={0} width={W} height={H} fill={P.navy} opacity={0.38} style={{ mixBlendMode: "multiply" }} />}
          {/* real light sources added on top */}
          {night &&
            lights.map(([x, y, r, c], i) => (
              <circle key={i} cx={x} cy={y} r={r} fill={`url(#${c})`} opacity={flicker} style={{ mixBlendMode: "screen" }} />
            ))}
          {/* drifting dust */}
          {night &&
            new Array(18).fill(0).map((_, i) => {
              const dx = ((i * 211 + frame * (0.4 + (i % 3) * 0.2)) % W);
              const dy = (i * 97 + Math.sin(frame / 30 + i) * 30) % H;
              return <circle key={`d${i}`} cx={dx} cy={dy} r={2} fill="#fff6dc" opacity={0.15} />;
            })}
        </svg>
        {scene.chart && <Chart spec={scene.chart} sceneStart={scene.start} />}
      </AbsoluteFill>

      {!hideText && (scene.text ?? []).map((t, i) => (
        <OnScreenText key={i} spec={t} appearFrame={Math.round((t.at ?? scene.start) * fps)} endFrame={endF} />
      ))}

      {effects.includes("dusty") && (
        <>
          <AbsoluteFill style={{ backgroundColor: "#9a8a6a", opacity: 0.32, mixBlendMode: "multiply" }} />
          <AbsoluteFill style={{ backgroundColor: "#c8b896", opacity: 0.12 }} />
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            {new Array(60).fill(0).map((_, i) => {
              const x = (i * 173 + frame * (0.3 + (i % 4) * 0.15)) % W;
              const y = (i * 89 + Math.sin(frame / 25 + i) * 40 + frame * 0.2) % H;
              return <circle key={i} cx={x} cy={y} r={i % 3 ? 2.5 : 4} fill="#f4ead2" opacity={0.35} />;
            })}
          </svg>
        </>
      )}
      {effects.includes("timelapse") && (
        <AbsoluteFill style={{ backgroundColor: Math.sin(local * 0.9) > 0 ? "#fff4d8" : "#0a0e20", opacity: interpolate(local, [0, len * 0.8, len], [0.35, 0.35, 0], { extrapolateRight: "clamp" }) }} />
      )}
      {effects.includes("red") && <AbsoluteFill style={{ backgroundColor: "#ff2a2a", opacity: 0.18, mixBlendMode: "multiply" }} />}
      {effects.includes("dim") && <AbsoluteFill style={{ backgroundColor: "#000", opacity: 0.45 }} />}
      {effects.includes("flash") && (
        <AbsoluteFill style={{ backgroundColor: "#fff", opacity: interpolate(local, [0, 8], [0.85, 0], { extrapolateRight: "clamp" }) }} />
      )}
    </AbsoluteFill>
  );
};
