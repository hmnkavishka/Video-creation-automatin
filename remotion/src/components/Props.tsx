import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PropSpec } from "../types";
import { H, palette as P, W } from "../style";

// Simple flat icons, each drawn around (0,0) at roughly 160px tall.
const Icon: React.FC<{ type: PropSpec["type"]; t: number }> = ({ type, t }) => {
  switch (type) {
    case "lamp":
      return (
        <g>
          <rect x={-4} y={-220} width={8} height={120} fill="#1a1d26" />
          <path d="M -60 -100 L 60 -100 L 30 -160 L -30 -160 Z" fill="#e7a95a" />
          <circle cx={0} cy={-92} r={16} fill={P.bulb} />
        </g>
      );
    case "tv":
      return (
        <g>
          <rect x={-120} y={-170} width={240} height={160} rx={14} fill="#1c2030" />
          <rect x={-104} y={-156} width={208} height={132} rx={6} fill={P.cool} opacity={0.6 + 0.4 * Math.abs(Math.sin(t / 5))} />
          <path d="M -40 -10 L -60 20 M 40 -10 L 60 20" stroke="#1c2030" strokeWidth={10} />
        </g>
      );
    case "phone":
      return (
        <g>
          <rect x={-55} y={-170} width={110} height={190} rx={18} fill="#1c2030" />
          <rect x={-45} y={-155} width={90} height={150} rx={8} fill={P.cool} />
          <circle cx={0} cy={6} r={6} fill="#3a3f52" />
        </g>
      );
    case "clock":
      return (
        <g>
          <circle cx={0} cy={-80} r={80} fill={P.paper} />
          <path d={`M 0 -80 L ${Math.cos(t / 10) * 55} ${-80 + Math.sin(t / 10) * 55}`} stroke={P.ink} strokeWidth={8} strokeLinecap="round" />
          <path d={`M 0 -80 L ${Math.cos(t / 120) * 35} ${-80 + Math.sin(t / 120) * 35}`} stroke={P.ink} strokeWidth={10} strokeLinecap="round" />
        </g>
      );
    case "dog":
      return (
        <g>
          <ellipse cx={0} cy={-60} rx={80} ry={40} fill="#c98a4a" />
          <circle cx={80} cy={-100} r={36} fill="#c98a4a" />
          <ellipse cx={100} cy={-130} rx={14} ry={26} fill="#8a5a2a" />
          <circle cx={92} cy={-104} r={5} fill="#1a1410" />
          <rect x={-60} y={-40} width={18} height={40} rx={8} fill="#c98a4a" />
          <rect x={40} y={-40} width={18} height={40} rx={8} fill="#c98a4a" />
          <path d={`M -78 -70 q -30 ${-20 + Math.sin(t / 3) * 18} -40 -40`} stroke="#c98a4a" strokeWidth={12} fill="none" strokeLinecap="round" />
        </g>
      );
    case "cat":
      return (
        <g>
          <ellipse cx={0} cy={-50} rx={60} ry={34} fill="#3a3a48" />
          <circle cx={60} cy={-92} r={32} fill="#3a3a48" />
          <path d="M 40 -116 l 8 -30 l 16 22 Z M 70 -118 l 14 -26 l 8 30 Z" fill="#3a3a48" />
          <circle cx={52} cy={-94} r={5} fill="#d8f06a" />
          <circle cx={72} cy={-94} r={5} fill="#d8f06a" />
          <path d={`M -58 -60 q -40 ${-30 + Math.sin(t / 4) * 10} -20 -70`} stroke="#3a3a48" strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>
      );
    case "heart":
      return <path d="M 0 -20 C -90 -80 -70 -170 0 -130 C 70 -170 90 -80 0 -20 Z" fill="#ff5a7a" />;
    case "question":
      return <text x={0} y={0} textAnchor="middle" fontSize={200} fontFamily="Anton, Impact" fill={P.accent}>?</text>;
    case "exclamation":
      return <text x={0} y={0} textAnchor="middle" fontSize={200} fontFamily="Anton, Impact" fill={P.danger}>!</text>;
    case "money":
      return (
        <g>
          <rect x={-110} y={-130} width={220} height={110} rx={10} fill="#5cbf6a" />
          <circle cx={0} cy={-75} r={34} fill="#3f9a4e" />
          <text x={0} y={-58} textAnchor="middle" fontSize={50} fontFamily="Anton, Impact" fill="#e6ffe9">$</text>
        </g>
      );
    case "door":
      return (
        <g>
          <rect x={-90} y={-330} width={180} height={330} rx={6} fill="#6a4a36" />
          <circle cx={58} cy={-160} r={10} fill="#e0c48a" />
        </g>
      );
    case "bed":
      return (
        <g>
          <rect x={-220} y={-110} width={440} height={110} rx={18} fill="#5b6fa8" />
          <rect x={-220} y={-170} width={40} height={170} rx={10} fill="#7a5a44" />
          <rect x={-170} y={-140} width={120} height={46} rx={20} fill="#eef0f6" />
        </g>
      );
    case "tree":
      return (
        <g>
          <rect x={-18} y={-160} width={36} height={160} fill="#5b4636" />
          <circle cx={0} cy={-220} r={110} fill="#3f7d55" />
        </g>
      );
    case "car":
      return (
        <g>
          <rect x={-180} y={-110} width={360} height={80} rx={24} fill="#d9534f" />
          <path d="M -100 -110 L -60 -170 L 80 -170 L 120 -110 Z" fill="#c4423e" />
          <circle cx={-100} cy={-30} r={34} fill="#1c2030" />
          <circle cx={100} cy={-30} r={34} fill="#1c2030" />
        </g>
      );
    case "globe":
      return (
        <g>
          <circle cx={0} cy={-100} r={100} fill="#3f78c9" />
          <path d="M -60 -150 q 40 -20 70 10 q 20 40 -30 50 q -40 10 -40 -60 Z M 20 -60 q 40 -20 60 10 q -10 30 -60 -10 Z" fill="#5cbf6a" />
        </g>
      );
    case "lightbulb":
      return (
        <g>
          <circle cx={0} cy={-120} r={70} fill={P.bulb} />
          <rect x={-30} y={-60} width={60} height={40} rx={6} fill="#9aa0ad" />
        </g>
      );
    case "skull":
      return (
        <g>
          <circle cx={0} cy={-110} r={80} fill={P.paper} />
          <rect x={-45} y={-60} width={90} height={50} rx={10} fill={P.paper} />
          <circle cx={-28} cy={-112} r={20} fill={P.ink} />
          <circle cx={28} cy={-112} r={20} fill={P.ink} />
        </g>
      );
    case "calendar":
      return (
        <g>
          <rect x={-90} y={-190} width={180} height={180} rx={14} fill={P.paper} />
          <rect x={-90} y={-190} width={180} height={50} rx={14} fill={P.danger} />
        </g>
      );
    case "arrow-up":
      return <path d="M 0 -200 L 90 -80 L 35 -80 L 35 0 L -35 0 L -35 -80 L -90 -80 Z" fill="#5cbf6a" />;
    case "arrow-down":
      return <path d="M 0 0 L 90 -120 L 35 -120 L 35 -200 L -35 -200 L -35 -120 L -90 -120 Z" fill={P.danger} />;
    case "x-mark":
      return <path d="M -80 -180 L 80 -20 M 80 -180 L -80 -20" stroke={P.danger} strokeWidth={36} strokeLinecap="round" />;
    case "check":
      return <path d="M -80 -100 L -20 -40 L 90 -170" stroke="#5cbf6a" strokeWidth={36} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    default:
      return null;
  }
};

export const PropItem: React.FC<{ spec: PropSpec; appearFrame: number }> = ({ spec, appearFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - appearFrame;
  if (local < 0) return null;
  const s = spring({ frame: local, fps, config: { damping: 12, stiffness: 180 } });
  const scale = (spec.scale ?? 1) * s;
  return (
    <g transform={`translate(${spec.x * W} ${spec.y * H}) scale(${scale})`}>
      {spec.glow && <circle cx={0} cy={-100} r={150} fill={P.lampAmber} opacity={0.18} />}
      <Icon type={spec.type} t={local} />
    </g>
  );
};
