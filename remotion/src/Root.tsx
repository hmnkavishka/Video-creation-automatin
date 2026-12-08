import React from "react";
import { Composition, Still } from "remotion";
import "@fontsource/anton/400.css";
import "@fontsource/caveat/700.css";
import "@fontsource/inter/800.css";
import { Video } from "./Video";
import { Thumbnail } from "./Thumbnail";
import { Cover, Vertical } from "./Vertical";
import { Plan, ThumbSpec } from "./types";
import samplePlan from "./sample-plan.json";

const sampleThumb: ThumbSpec = {
  setting: "kitchen",
  time: "night",
  text: "NOBODY REMEMBERS",
  textPos: "left",
  characters: [{ id: "you", x: 0.72, scale: 2.0, mood: "shocked" }],
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Video"
        component={Video as unknown as React.FC<Record<string, unknown>>}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={300}
        defaultProps={samplePlan as unknown as Record<string, unknown>}
        calculateMetadata={({ props }) => {
          const p = props as unknown as Plan;
          const fps = p.fps ?? 30;
          return { durationInFrames: Math.max(1, Math.ceil((p.duration + 0.5) * fps)), fps };
        }}
      />
      <Composition
        id="Vertical"
        component={Vertical as unknown as React.FC<Record<string, unknown>>}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={300}
        defaultProps={samplePlan as unknown as Record<string, unknown>}
        calculateMetadata={({ props }) => {
          const p = props as unknown as Plan;
          const fps = p.fps ?? 30;
          return { durationInFrames: Math.max(1, Math.ceil((p.duration + 0.5) * fps)), fps };
        }}
      />
      <Still
        id="Cover"
        component={Cover as unknown as React.FC<Record<string, unknown>>}
        width={1080}
        height={1920}
        defaultProps={sampleThumb as unknown as Record<string, unknown>}
      />
      <Still
        id="Thumbnail"
        component={Thumbnail as unknown as React.FC<Record<string, unknown>>}
        width={1280}
        height={720}
        defaultProps={sampleThumb as unknown as Record<string, unknown>}
      />
    </>
  );
};
