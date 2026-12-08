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

const Robot: React.FC<{ local: number; tilt: number; mood: string }> = ({ local, tilt, mood }) => {
  const blink = Math.sin(local / 6) > 0 ? 1 : 0.35;
  const eyeH = mood === "shocked" ? 30 : mood === "happy" ? 8 : 18;
  return (
    <g>
      {/* wheels + base */}
      <rect x={-62} y={-70} width={124} height={46} rx={16} fill="#56657a" />
      <circle cx={-36} cy={-22} r={22} fill="#262c38" />
      <circle cx={36} cy={-22} r={22} fill="#262c38" />
      <circle cx={-36} cy={-22} r={8} fill="#8a96a8" />
      <circle cx={36} cy={-22} r={8} fill="#8a96a8" />
      {/* arms */}
      <rect x={-96} y={-215} width={26} height={110} rx={12} fill="#7d8ca2" />
      <rect x={70} y={-215} width={26} height={110} rx={12} fill="#7d8ca2" />
      <rect x={64} y={-180} width={38} height={28} rx={5} fill="#7fe8ff" opacity={0.85} />
      <circle cx={-83} cy={-100} r={16} fill="#56657a" />
      <circle cx={83} cy={-100} r={16} fill="#56657a" />
      {/* body */}
      <rect x={-72} y={-235} width={144} height={170} rx={24} fill="#a9bad0" />
      <rect x={-46} y={-170} width={92} height={60} rx={10} fill="#8ea0b8" />
      <circle cx={-22} cy={-140} r={7} fill="#ffcf4a" />
      <circle cx={0} cy={-140} r={7} fill="#5cbf6a" />
      <circle cx={22} cy={-140} r={7} fill="#ff4d4d" />
      {/* tiny tie */}
      <path d="M -10 -232 L 10 -232 L 6 -220 L 14 -178 L 0 -166 L -14 -178 L -6 -220 Z" fill="#d23c3c" />
      {/* head */}
      <g transform={`rotate(${tilt} 0 -240)`}>
        <rect x={-8} y={-250} width={16} height={20} fill="#7d8ca2" />
        <rect x={-68} y={-350} width={136} height={104} rx={22} fill="#c3d0e0" />
        <rect x={-54} y={-332} width={108} height={64} rx={14} fill="#1c2232" />
        <rect x={-38} y={-300 - eyeH / 2} width={26} height={eyeH} rx={6} fill="#7fe8ff" opacity={blink} />
        <rect x={12} y={-300 - eyeH / 2} width={26} height={eyeH} rx={6} fill="#7fe8ff" opacity={blink} />
        <line x1={0} y1={-350} x2={0} y2={-385} stroke="#7d8ca2" strokeWidth={6} />
        <circle cx={0} cy={-390} r={10} fill="#ff4d4d" opacity={0.5 + 0.5 * Math.abs(Math.sin(local / 8))} />
      </g>
    </g>
  );
};

const Nest: React.FC<{ local: number }> = ({ local }) => {
  const bob = Math.abs(Math.sin(local / 7)) * -8;
  return (
    <g transform="translate(0 -322)">
      <ellipse cx={0} cy={0} rx={62} ry={22} fill="#7a5530" />
      <path d="M -60 -4 q 30 12 60 0 q 30 -12 60 0 M -52 6 q 26 -10 52 0 q 26 10 52 0" stroke="#5a3d20" strokeWidth={4} fill="none" />
      <g transform={`translate(10 ${-24 + bob})`}>
        <ellipse cx={0} cy={0} rx={26} ry={20} fill="#5b8fd6" />
        <circle cx={20} cy={-18} r={15} fill="#5b8fd6" />
        <path d="M 33 -20 l 16 4 l -16 5 Z" fill="#f0a030" />
        <circle cx={24} cy={-21} r={3.5} fill="#111" />
        <path d="M -22 -4 l -18 -10 l 4 16 Z" fill="#3f6fb4" />
      </g>
    </g>
  );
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
  let reach = 0;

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
  } else if (action === "reach") {
    // front arm swings up over the head (hits the snooze button when lying down)
    reach = interpolate(local, [0, fps * 0.25, fps * 0.45], [0, 175, 160], { extrapolateRight: "clamp" });
  } else if (action === "lie" || action === "snooze") {
    if (action === "snooze") reach = interpolate(local, [0, fps * 0.2, fps * 0.35, fps * 0.7], [0, 150, 175, 40], { extrapolateRight: "clamp" });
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
  const sleepyEyes = mood === "sleepy";
  const hairLong = Math.max(0, Math.min(1, spec.hairLong ?? 0));
  const beard = Math.max(0, Math.min(1, spec.beard ?? 0));
  const isRobot = spec.id === "robot";
  const bigEyes = mood === "shocked" || mood === "scared";

  return (
    <g transform={`translate(${x} ${groundY + yOff}) scale(${scale * pop} ${scale * pop}) rotate(${rot})`}>
      {/* contact shadow */}
      {action !== "lie" && action !== "snooze" && <ellipse cx={0} cy={4} rx={70} ry={12} fill="#000" opacity={0.35} />}
      {isRobot ? (
        <g transform={`scale(${facing} 1)`}>
          <Robot local={local} tilt={action === "turn" ? interpolate(local, [0, 8], [0, 14], { extrapolateRight: "clamp" }) : 0} mood={mood} />
        </g>
      ) : (
      <g transform={`scale(${facing} 1)`}>
        {/* grown-out hair (behind the head) */}
        {hairLong > 0 && <rect x={-74} y={-320} width={148} height={70 + hairLong * 230} rx={44} fill={hair} />}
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
        <g transform={`rotate(${-12 - legSwing * 0.6 - armWave - (armWave ? 120 : 0) - reach} 52 -180)`}>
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
        {/* long fringe falling over the forehead */}
        {hairLong > 0.3 && (
          <path d={`M -64 -270 Q -40 ${-250 + hairLong * 30} -10 -262 Q 20 ${-246 + hairLong * 28} 64 -270 Q 62 -340 0 -334 Q -62 -340 -64 -270 Z`} fill={hair} />
        )}
        {!dim && (
          <g>
            {sleepyEyes ? (
              <>
                <path d={`M -32 ${eyeY - 4} q 10 10 20 0`} stroke="#1a1410" strokeWidth={5} fill="none" strokeLinecap="round" />
                <circle cx={22} cy={eyeY} r={13} fill="#fff" />
                <circle cx={22} cy={eyeY} r={6} fill="#1a1410" />
              </>
            ) : sleepEyes ? (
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
        {/* beard grows from the chin; at 1 it reaches the floor and pools */}
        {beard > 0 && (
          <g>
            <path
              d={`M -46 -236 Q -56 -210 ${-34 - beard * 10} ${-200 + beard * 200} q 12 14 22 0 q 12 14 24 0 q 12 14 24 0 q 12 14 22 -2 Q 56 -210 46 -236 Q 0 -205 -46 -236 Z`}
              fill={dim ? "#0c0f1a" : "#e9e4da"}
            />
            {beard >= 0.98 && <ellipse cx={20} cy={-4} rx={95} ry={16} fill={dim ? "#0c0f1a" : "#e9e4da"} />}
            {!dim && <Mouth mood={mood} cx={0} cy={-228} />}
          </g>
        )}
        {spec.nest && <Nest local={local} />}
      </g>
      )}
    </g>
  );
};
