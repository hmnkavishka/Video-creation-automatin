import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CharacterSpec } from "../types";
import { CastColor, defaultCast, FLOOR_Y, H, W } from "../style";

type Props = {
  spec: CharacterSpec;
  sceneStartFrame: number;
  sceneEndFrame: number;
  cast?: Record<string, CastColor>;
};

const SKIN = "#f2c9a0";

const Mouth: React.FC<{ mood: string; cx: number; cy: number }> = ({ mood, cx, cy }) => {
  const s = "#2a1a14";
  switch (mood) {
    case "happy":
      return <path d={`M ${cx - 14} ${cy - 2} Q ${cx} ${cy + 14} ${cx + 14} ${cy - 2}`} stroke={s} strokeWidth={4} fill="none" strokeLinecap="round" />;
    case "sad":
      return <path d={`M ${cx - 12} ${cy + 8} Q ${cx} ${cy - 4} ${cx + 12} ${cy + 8}`} stroke={s} strokeWidth={4} fill="none" strokeLinecap="round" />;
    case "scared":
      return <path d={`M ${cx - 14} ${cy + 4} l 7 -5 l 7 5 l 7 -5 l 7 5`} stroke={s} strokeWidth={3.5} fill="none" strokeLinejoin="round" />;
    case "shocked":
      return <ellipse cx={cx} cy={cy + 4} rx={9} ry={12} fill={s} />;
    case "angry":
      return <path d={`M ${cx - 13} ${cy + 6} L ${cx + 13} ${cy + 6}`} stroke={s} strokeWidth={4.5} strokeLinecap="round" />;
    case "thinking":
      return <path d={`M ${cx - 10} ${cy + 4} Q ${cx + 2} ${cy} ${cx + 12} ${cy + 6}`} stroke={s} strokeWidth={4} fill="none" strokeLinecap="round" />;
    default:
      return <path d={`M ${cx - 10} ${cy + 3} L ${cx + 10} ${cy + 3}`} stroke={s} strokeWidth={4} strokeLinecap="round" />;
  }
};

export const Character: React.FC<Props> = ({ spec, sceneStartFrame, sceneEndFrame, cast }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - sceneStartFrame;
  const len = Math.max(1, sceneEndFrame - sceneStartFrame);
  const colors = (cast ?? defaultCast)[spec.id] ?? defaultCast[spec.id] ?? defaultCast.stranger;
  const mood = spec.mood ?? "neutral";
  const action = spec.action ?? "idle";
  const scale = (spec.scale ?? 1) * 1.15;
  const facing = spec.facing ?? 1;

  // entrance pop
  const pop = spring({ frame: local, fps, config: { damping: 14, stiffness: 160 } });

  let x = spec.x * W;
  let yOff = 0;
  let rot = 0;
  let legSwing = 0;
  let armWave = 0;

  if (action === "walk") {
    const to = (spec.toX ?? spec.x + 0.2) * W;
    x = interpolate(local, [0, len], [spec.x * W, to], { extrapolateRight: "clamp" });
    legSwing = Math.sin(local * 0.45) * 18;
    yOff = -Math.abs(Math.sin(local * 0.45)) * 6;
  } else if (action === "jump") {
    yOff = -Math.abs(Math.sin((local / fps) * Math.PI * 1.6)) * 70;
  } else if (action === "shake") {
    rot = Math.sin(local * 1.9) * 4;
    x += Math.sin(local * 2.3) * 4;
  } else if (action === "wave") {
    armWave = Math.sin(local * 0.5) * 35;
  } else if (action === "fall") {
    rot = interpolate(local, [0, fps * 0.5], [0, 82], { extrapolateRight: "clamp" }) * facing;
  } else if (action === "lie") {
    rot = -90 * facing; // lying down, head toward -x when facing 1
    yOff = Math.sin(local / 20) * 2;
  } else {
    yOff = Math.sin(local / 12) * 3; // breathing
  }

  const groundY = (spec.y ?? FLOOR_Y) * H;
  const dim = spec.dim;
  const body = dim ? "#121624" : colors.body;
  const legs = dim ? "#0f1320" : colors.legs;
  const hair = dim ? "#0c0f1a" : colors.hair;
  const skin = dim ? "#141828" : colors.skin ?? SKIN;
  const eyeY = -258;
  const happyEyes = mood === "happy";
  const sleepEyes = mood === "sleeping";
  const bigEyes = mood === "shocked" || mood === "scared";

  return (
    <g transform={`translate(${x} ${groundY + yOff}) scale(${scale * pop} ${scale * pop}) rotate(${rot})`}>
      {/* contact shadow */}
      {action !== "lie" && <ellipse cx={0} cy={4} rx={70} ry={12} fill="#000" opacity={0.35} />}
      <g transform={`scale(${facing} 1)`}>
        {/* legs */}
        <g transform={`rotate(${legSwing} -18 -95)`}>
          <rect x={-34} y={-100} width={30} height={100} rx={14} fill={legs} />
        </g>
        <g transform={`rotate(${-legSwing} 18 -95)`}>
          <rect x={4} y={-100} width={30} height={100} rx={14} fill={legs} />
        </g>
        {/* arms */}
        <g transform={`rotate(${12 + legSwing * 0.6} -52 -180)`}>
          <rect x={-74} y={-185} width={26} height={92} rx={13} fill={body} />
          <circle cx={-61} cy={-92} r={17} fill={skin} />
        </g>
        <g transform={`rotate(${-12 - legSwing * 0.6 - armWave - (armWave ? 120 : 0)} 52 -180)`}>
          <rect x={48} y={-185} width={26} height={92} rx={13} fill={body} />
          <circle cx={61} cy={-92} r={17} fill={skin} />
        </g>
        {/* body (capsule) */}
        <rect x={-55} y={-200} width={110} height={118} rx={46} fill={body} />
        {/* head */}
        <circle cx={0} cy={-262} r={62} fill={skin} />
        {/* hair */}
        {(colors.hairStyle ?? "short") === "long" && <rect x={-70} y={-300} width={140} height={120} rx={40} fill={hair} />}
        {(colors.hairStyle ?? "short") === "long" && <circle cx={0} cy={-262} r={62} fill={skin} />}
        {colors.hairStyle === "bun" && <circle cx={0} cy={-338} r={30} fill={hair} />}
        {colors.hairStyle === "spiky" ? (
          <path d="M -62 -268 L -58 -322 L -30 -300 L -14 -345 L 8 -305 L 30 -342 L 40 -300 L 64 -318 L 62 -268 Q 0 -300 -62 -268 Z" fill={hair} />
        ) : colors.hairStyle !== "bald" ? (
          <path d="M -62 -268 Q -60 -340 0 -332 Q 62 -340 62 -268 Q 40 -300 0 -296 Q -40 -300 -62 -268 Z" fill={hair} />
        ) : (
          <path d="M -62 -258 Q -66 -290 -52 -296 L -50 -262 Z M 62 -258 Q 66 -290 52 -296 L 50 -262 Z" fill={hair} />
        )}
        {!dim && (
          <g>
            {sleepEyes ? (
              <>
                <path d={`M -32 ${eyeY - 4} q 10 10 20 0`} stroke="#1a1410" strokeWidth={5} fill="none" strokeLinecap="round" />
                <path d={`M 12 ${eyeY - 4} q 10 10 20 0`} stroke="#1a1410" strokeWidth={5} fill="none" strokeLinecap="round" />
              </>
            ) : happyEyes ? (
              <>
                <path d={`M -32 ${eyeY} q 10 -12 20 0`} stroke="#1a1410" strokeWidth={5} fill="none" strokeLinecap="round" />
                <path d={`M 12 ${eyeY} q 10 -12 20 0`} stroke="#1a1410" strokeWidth={5} fill="none" strokeLinecap="round" />
              </>
            ) : (
              <>
                {bigEyes && <circle cx={-22} cy={eyeY} r={13} fill="#fff" />}
                {bigEyes && <circle cx={22} cy={eyeY} r={13} fill="#fff" />}
                <circle cx={-22} cy={eyeY} r={bigEyes ? 5 : 7} fill="#1a1410" />
                <circle cx={22} cy={eyeY} r={bigEyes ? 5 : 7} fill="#1a1410" />
              </>
            )}
            {mood === "angry" && (
              <>
                <path d="M -36 -284 L -10 -274" stroke="#1a1410" strokeWidth={5} strokeLinecap="round" />
                <path d="M 36 -284 L 10 -274" stroke="#1a1410" strokeWidth={5} strokeLinecap="round" />
              </>
            )}
            {mood === "sad" && (
              <>
                <path d="M -34 -276 L -12 -282" stroke="#1a1410" strokeWidth={4} strokeLinecap="round" />
                <path d="M 34 -276 L 12 -282" stroke="#1a1410" strokeWidth={4} strokeLinecap="round" />
              </>
            )}
            {colors.glasses && (
              <g stroke="#1a1410" strokeWidth={4} fill="none">
                <circle cx={-22} cy={eyeY} r={17} />
                <circle cx={22} cy={eyeY} r={17} />
                <path d={`M -5 ${eyeY} L 5 ${eyeY}`} />
              </g>
            )}
            <Mouth mood={mood} cx={0} cy={-228} />
          </g>
        )}
      </g>
    </g>
  );
};
