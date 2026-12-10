import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PropSpec } from "../types";
import { H, palette as P, W } from "../style";

// Simple flat icons, each drawn around (0,0) at roughly 160px tall.
const Icon: React.FC<{ type: PropSpec["type"]; t: number; spin?: number; label?: string }> = ({ type, t, spin = 1, label }) => {
  switch (type) {
    case "payslip":
      return (
        <g transform="rotate(-4 0 -100)">
          <rect x={-95} y={-215} width={190} height={215} rx={10} fill={P.paper} />
          <rect x={-95} y={-215} width={190} height={34} rx={10} fill="#5cbf6a" />
          {[-160, -136, -112].map((y, i) => <rect key={i} x={-70} y={y} width={i === 1 ? 90 : 130} height={10} rx={5} fill="#c9c2b4" />)}
          <rect x={-70} y={-86} width={140} height={4} fill="#c9c2b4" />
          <text x={0} y={-24} textAnchor="middle" fontSize={label && label.length > 5 ? 44 : 56} fontFamily="Anton, Impact" fill="#3f9a4e">{label ?? "$"}</text>
        </g>
      );
    case "cart":
      return (
        <g>
          <path d="M -130 -200 L -95 -200 L -60 -60 L 110 -60 L 135 -165 L -85 -165" stroke="#c9cfdc" strokeWidth={14} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <rect x={-70} y={-160} width={195} height={96} rx={8} fill="#c9cfdc" opacity={0.35} />
          <rect x={-55} y={-215} width={60} height={70} rx={8} fill="#f07a66" />
          <rect x={10} y={-240} width={50} height={95} rx={8} fill="#ffcf4a" />
          <circle cx={75} cy={-185} r={38} fill="#5cbf6a" />
          <circle cx={-40} cy={-22} r={20} fill="#2a2f3d" />
          <circle cx={90} cy={-22} r={20} fill="#2a2f3d" />
        </g>
      );
    case "alarm": {
      const ring = t < 60 ? Math.sin(t * 2.2) * 9 : 0; // rings for ~2 s after it appears
      return (
        <g transform={`rotate(${ring} 0 -80)`}>
          <circle cx={-48} cy={-150} r={26} fill="#d9d9d9" />
          <circle cx={48} cy={-150} r={26} fill="#d9d9d9" />
          <rect x={-6} y={-178} width={12} height={20} fill="#9a9a9a" />
          <path d="M -50 -20 L -70 8 M 50 -20 L 70 8" stroke="#2a2f3d" strokeWidth={10} strokeLinecap="round" />
          <circle cx={0} cy={-80} r={78} fill="#e0473f" />
          <circle cx={0} cy={-80} r={60} fill={P.paper} />
          <path d={`M 0 -80 L ${Math.cos(t / 10 * spin) * 42} ${-80 + Math.sin(t / 10 * spin) * 42}`} stroke={P.ink} strokeWidth={6} strokeLinecap="round" />
          <path d={`M 0 -80 L ${Math.cos(t / 120 * spin - 1.2) * 28} ${-80 + Math.sin(t / 120 * spin - 1.2) * 28}`} stroke={P.ink} strokeWidth={8} strokeLinecap="round" />
          {t < 60 && (
            <g stroke={P.accent} strokeWidth={7} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t)}>
              <path d="M -110 -170 l -30 -20 M -118 -120 l -36 0 M 110 -170 l 30 -20 M 118 -120 l 36 0" />
            </g>
          )}
        </g>
      );
    }
    case "chips":
    case "chips-open": {
      // crinkly foil snack bag; wobbles when it first appears
      const wob = t < 24 ? Math.sin(t * 1.6) * 6 * (1 - t / 24) : 0;
      const open = type === "chips-open";
      return (
        <g transform={`rotate(${wob} 0 -80)`}>
          <path d={open
            ? "M -70 0 L -78 -150 L -60 -176 L -30 -158 L 0 -180 L 30 -158 L 60 -176 L 78 -150 L 70 0 Z"
            : "M -70 0 L -80 -160 L -64 -172 L -48 -160 L -32 -172 L -16 -160 L 0 -172 L 16 -160 L 32 -172 L 48 -160 L 64 -172 L 80 -160 L 70 0 Z"}
            fill="#f2a33a" />
          <path d="M -72 -20 L 72 -20 L 70 0 L -70 0 Z" fill="#d9822a" />
          <circle cx={0} cy={-88} r={40} fill="#ffe14d" />
          <path d="M -28 -88 Q 0 -120 28 -88 Q 0 -60 -28 -88 Z" fill="#e0473f" />
          <path d="M -60 -140 L -50 -40" stroke="#fff6d6" strokeWidth={8} opacity={0.45} strokeLinecap="round" />
          {open && (
            <g fill="#f7d26a">
              <ellipse cx={-22} cy={-178} rx={20} ry={12} transform="rotate(-20 -22 -178)" />
              <ellipse cx={18} cy={-184} rx={18} ry={11} transform="rotate(25 18 -184)" />
            </g>
          )}
        </g>
      );
    }
    case "jar":
      return (
        <g>
          <rect x={-60} y={-150} width={120} height={150} rx={26} fill="#bfe3f2" opacity={0.75} />
          <rect x={-48} y={-176} width={96} height={30} rx={8} fill="#e0473f" />
          {[[-22, -40], [18, -55], [-10, -95], [26, -110]].map(([x, y], i) => (
            <g key={i}><circle cx={x} cy={y} r={22} fill="#c98a4a" /><circle cx={x - 6} cy={y - 4} r={4} fill="#5a3418" /><circle cx={x + 7} cy={y + 5} r={4} fill="#5a3418" /></g>
          ))}
        </g>
      );
    case "salsa":
      return (
        <g>
          <rect x={-50} y={-120} width={100} height={120} rx={14} fill="#d8443a" />
          <rect x={-44} y={-150} width={88} height={34} rx={6} fill="#e8c34a" />
          <rect x={-50} y={-90} width={100} height={46} fill="#fff1cc" />
          <path d="M -30 -66 q 30 -24 60 0" stroke="#3f8f4e" strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      );
    case "icecream":
      return (
        <g>
          <path d="M -70 -120 L 70 -120 L 56 0 L -56 0 Z" fill="#f4f0ea" />
          <ellipse cx={0} cy={-120} rx={70} ry={16} fill="#f2a6c4" />
          <rect x={-70} y={-88} width={140} height={22} fill="#f2a6c4" />
          <path d="M 20 -130 L 70 -210" stroke="#d9d9d9" strokeWidth={12} strokeLinecap="round" />
          <ellipse cx={74} cy={-218} rx={16} ry={24} fill="#d9d9d9" />
        </g>
      );
    case "web":
      return (
        <g stroke="#e8ecf4" strokeWidth={3} fill="none" opacity={0.75}>
          <path d="M 0 0 L 260 0 M 0 0 L 0 260 M 0 0 L 230 120 M 0 0 L 120 230 M 0 0 L 190 190" />
          {[60, 120, 180, 240].map((r) => (
            <path key={r} d={`M ${r} 0 Q ${r * 0.85} ${r * 0.25} ${r * 0.9 * 0.87} ${r * 0.9 * 0.47} Q ${r * 0.6} ${r * 0.55} ${r * 0.7} ${r * 0.7} Q ${r * 0.55} ${r * 0.6} ${r * 0.47} ${r * 0.87 * 0.9} Q ${r * 0.25} ${r * 0.85} 0 ${r}`} />
          ))}
          <line x1={150} y1={150} x2={150} y2={150 + 30 + Math.sin(t / 15) * 8} />
          <circle cx={150} cy={186 + Math.sin(t / 15) * 8} r={10} fill="#1a1d26" stroke="none" />
        </g>
      );
    case "vines": {
      // grows over ~2 s; drawn around a 600x400 box (top-left at 0,0)
      const g = Math.min(1, t / 60);
      const len = 1400;
      return (
        <g>
          {["M -40 420 C 80 300 40 180 160 120 S 360 20 460 90 S 600 160 660 40",
            "M 600 430 C 520 320 600 240 520 170 S 380 160 330 60",
            "M -20 60 C 80 100 120 40 220 70 S 300 200 250 300"].map((d, i) => (
            <path key={i} d={d} stroke="#3f8f4e" strokeWidth={16} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - g)} />
          ))}
          {[[40, 300], [150, 125], [260, 60], [420, 75], [590, 130], [560, 320], [470, 165], [350, 80], [120, 75], [230, 180], [255, 290]].map(([x, y], i) =>
            g > (i + 1) / 13 ? (
              <ellipse key={i} cx={x} cy={y} rx={28} ry={14} fill={i % 2 ? "#5cbf6a" : "#4ea85c"} transform={`rotate(${(i * 47) % 180} ${x} ${y})`} />
            ) : null,
          )}
        </g>
      );
    }
    case "flying-car":
      return (
        <g transform={`translate(0 ${Math.sin(t / 9) * 8})`}>
          <ellipse cx={0} cy={10} rx={130} ry={18} fill="#7fe8ff" opacity={0.35} />
          <path d="M -150 -20 Q -150 -60 -90 -64 L 80 -64 Q 150 -60 160 -20 Q 160 0 140 0 L -130 0 Q -150 0 -150 -20 Z" fill="#e0473f" />
          <path d="M -70 -64 Q -50 -110 10 -110 Q 70 -110 90 -64 Z" fill="#9fdcff" opacity={0.9} />
          <rect x={-120} y={-8} width={40} height={14} rx={6} fill="#7fe8ff" />
          <rect x={80} y={-8} width={40} height={14} rx={6} fill="#7fe8ff" />
          <circle cx={150} cy={-30} r={8} fill={P.bulb} />
        </g>
      );
    case "bird":
      return (
        <g transform={`translate(0 ${Math.abs(Math.sin(t / 7)) * -10})`}>
          <ellipse cx={0} cy={-30} rx={34} ry={26} fill="#5b8fd6" />
          <circle cx={26} cy={-54} r={19} fill="#5b8fd6" />
          <path d="M 43 -56 l 20 5 l -20 6 Z" fill="#f0a030" />
          <circle cx={31} cy={-58} r={4} fill="#111" />
          <path d="M -28 -34 l -24 -14 l 6 22 Z" fill="#3f6fb4" />
          <path d="M -6 -6 l 0 10 M 8 -6 l 0 10" stroke="#f0a030" strokeWidth={4} />
        </g>
      );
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
          <path d={`M 0 -80 L ${Math.cos((t / 10) * spin) * 55} ${-80 + Math.sin((t / 10) * spin) * 55}`} stroke={P.ink} strokeWidth={8} strokeLinecap="round" />
          <path d={`M 0 -80 L ${Math.cos((t / 120) * spin) * 35} ${-80 + Math.sin((t / 120) * spin) * 35}`} stroke={P.ink} strokeWidth={10} strokeLinecap="round" />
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
  const dx = (spec.drift ?? 0) * W * (local / fps);
  return (
    <g transform={`translate(${spec.x * W + dx} ${spec.y * H}) scale(${scale * (spec.flip ? -1 : 1)} ${scale})`}>
      {spec.glow && <circle cx={0} cy={-100} r={150} fill={P.lampAmber} opacity={0.18} />}
      <Icon type={spec.type} t={local} spin={spec.spin} label={spec.label} />
    </g>
  );
};
