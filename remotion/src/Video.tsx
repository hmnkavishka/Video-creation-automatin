import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Plan } from "./types";
import { LETTERBOX } from "./style";
import { SceneView } from "./components/SceneView";
import { Captions } from "./components/Texts";

export const Video: React.FC<Plan> = (plan) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const scenes = [...plan.scenes].sort((a, b) => a.start - b.start);
  // active scene = last one whose start <= t (holds through gaps)
  let active = scenes[0];
  for (const s of scenes) if (s.start <= t + 1e-6) active = s;

  const allSfx = scenes.flatMap((s) => s.sfx ?? []);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {active && <SceneView key={`${active.start}`} scene={active} plan={plan} />}

      {plan.captions !== false && plan.words && <Captions words={plan.words} />}

      {/* vignette + letterbox */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: LETTERBOX, background: "#000" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: LETTERBOX, background: "#000" }} />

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
