import React from "react";
import { useCurrentFrame } from "remotion";
import { Setting } from "../types";
import { FLOOR_Y, H, palette as P, W } from "../style";

// Flat 2D backgrounds. No outlines, no shading on shapes; lighting is added
// on top by <Lighting/>. Each setting returns SVG elements in a 1920x1080 space.

const floorY = FLOOR_Y * H;

const Window: React.FC<{ x: number; y: number; w: number; h: number; time: string }> = ({ x, y, w, h, time }) => {
  const sky = time === "day" ? P.daySky : time === "dusk" ? "#e8935a" : P.skyTop;
  const sky2 = time === "day" ? "#cfe3f7" : time === "dusk" ? "#7a4a8a" : P.skyBottom;
  return (
    <g>
      <defs>
        <linearGradient id={`win${x}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky} />
          <stop offset="1" stopColor={sky2} />
        </linearGradient>
      </defs>
      <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx={10} fill="#d9dde6" opacity={0.85} />
      <rect x={x} y={y} width={w} height={h} fill={`url(#win${x})`} />
      {time !== "day" && <circle cx={x + w * 0.72} cy={y + h * 0.3} r={Math.min(w, h) * 0.09} fill="#f3f1e4" />}
      {time === "day" && <circle cx={x + w * 0.72} cy={y + h * 0.3} r={Math.min(w, h) * 0.1} fill="#fff4c2" />}
      <rect x={x + w / 2 - 6} y={y} width={12} height={h} fill="#d9dde6" />
      <rect x={x} y={y + h / 2 - 6} width={w} height={12} fill="#d9dde6" />
    </g>
  );
};

const Stars: React.FC<{ n?: number }> = ({ n = 70 }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const x = (i * 337) % W;
        const y = (i * 151) % (H * 0.7);
        const tw = 0.5 + 0.5 * Math.sin(frame / 15 + i);
        return <circle key={i} cx={x} cy={y} r={i % 5 === 0 ? 2.6 : 1.6} fill="#fff" opacity={0.3 + 0.6 * tw} />;
      })}
    </g>
  );
};

const FutureCity: React.FC = () => {
  const frame = useCurrentFrame();
  const towers = [
    [0, 180, 260], [230, 90, 200], [410, 260, 240], [640, 40, 180], [800, 150, 280],
    [1060, 60, 210], [1250, 220, 230], [1460, 20, 190], [1630, 140, 300],
  ];
  const lanes = [
    { y: 230, speed: 9, color: "#e0473f", dir: 1 },
    { y: 330, speed: 6, color: "#ffcf4a", dir: -1 },
    { y: 450, speed: 12, color: "#5cbf6a", dir: 1 },
  ];
  return (
    <g>
      <defs>
        <linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a1446" />
          <stop offset="0.6" stopColor="#4a2a7a" />
          <stop offset="1" stopColor="#c04a8a" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={H} fill="url(#fsky)" />
      <Stars n={40} />
      {towers.map(([x, top, w], i) => (
        <g key={i}>
          <rect x={x} y={top + 120} width={w} height={H} rx={i % 3 === 0 ? 40 : 6} fill={i % 2 ? "#221c48" : "#2c2458"} />
          {new Array(10).fill(0).map((_, j) => (
            <rect key={j} x={x + 24 + (j % 3) * (w / 3.4)} y={top + 170 + Math.floor(j / 3) * 70} width={w / 6} height={22} rx={4}
              fill={(i + j) % 4 === 0 ? "#ff5ac8" : (i + j) % 3 === 0 ? "#7fe8ff" : "#3a3270"} opacity={0.9} />
          ))}
          {i % 3 === 1 && <rect x={x + w / 2 - 3} y={top + 40} width={6} height={80} fill="#7fe8ff" />}
        </g>
      ))}
      {/* hologram billboard */}
      <rect x={880} y={300} width={220} height={120} rx={10} fill="#7fe8ff" opacity={0.25 + 0.1 * Math.sin(frame / 6)} />
      <text x={990} y={378} textAnchor="middle" fontSize={56} fontFamily="Anton, Impact" fill="#7fe8ff" opacity={0.8}>2126</text>
      {/* flying traffic lanes */}
      {lanes.map((l, i) =>
        [0, 1, 2].map((k) => {
          const x = ((frame * l.speed + k * 760 + i * 300) % (W + 400)) - 200;
          const cx = l.dir === 1 ? x : W - x;
          return (
            <g key={`${i}-${k}`} transform={`translate(${cx} ${l.y + Math.sin(frame / 10 + k) * 6}) scale(${0.45 * l.dir} 0.45)`}>
              <ellipse cx={0} cy={14} rx={130} ry={18} fill="#7fe8ff" opacity={0.35} />
              <path d="M -150 -20 Q -150 -60 -90 -64 L 80 -64 Q 150 -60 160 -20 Q 160 0 140 0 L -130 0 Q -150 0 -150 -20 Z" fill={l.color} />
              <path d="M -70 -64 Q -50 -110 10 -110 Q 70 -110 90 -64 Z" fill="#9fdcff" />
            </g>
          );
        }),
      )}
      <rect x={0} y={floorY} width={W} height={H - floorY} fill="#15102e" />
      <rect x={0} y={floorY} width={W} height={6} fill="#ff5ac8" opacity={0.6} />
    </g>
  );
};

export const Room: React.FC<{ setting: Setting; time?: string }> = ({ setting, time = "night" }) => {
  const day = time === "day";
  const wallTop = day ? P.dayWall : P.wallTop;
  const wallBottom = day ? "#7489ad" : P.wallBottom;

  const Walls = (
    <g>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={wallTop} />
          <stop offset="1" stopColor={wallBottom} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={floorY} fill="url(#wall)" />
      <rect x={0} y={floorY} width={W} height={H - floorY} fill={P.floor} />
      <rect x={0} y={floorY} width={W} height={10} fill={P.floorDark} opacity={0.6} />
    </g>
  );

  switch (setting) {
    case "kitchen":
      return (
        <g>
          {Walls}
          <Window x={660} y={170} w={560} h={330} time={time} />
          {/* tiles */}
          {new Array(16).fill(0).map((_, i) => (
            <rect key={i} x={120 + (i % 8) * 130} y={560 + Math.floor(i / 8) * 46} width={118} height={38} rx={6} fill="#e7e9ef" opacity={0.18} />
          ))}
          {/* counter */}
          <rect x={80} y={650} width={1180} height={40} fill="#c9ced8" opacity={0.9} />
          <rect x={100} y={690} width={1140} height={floorY - 690} fill="#3f6b6b" />
          {/* fridge */}
          <rect x={1430} y={300} width={250} height={floorY - 300} rx={18} fill="#8fb4e0" />
          <rect x={1430} y={520} width={250} height={8} fill="#6d8fbd" />
          <rect x={1450} y={360} width={10} height={110} rx={5} fill="#d7e5f5" />
          <rect x={1520} y={360} width={40} height={40} rx={4} fill="#f0d25c" />
          <rect x={1580} y={600} width={40} height={50} rx={4} fill="#5cbf6a" />
          {/* plant */}
          <rect x={880} y={600} width={60} height={50} rx={8} fill="#c96a3d" />
          <path d="M 910 600 q -40 -70 -10 -110 M 910 600 q 10 -90 40 -100 M 910 600 q -10 -60 -60 -70" stroke="#4e9a5a" strokeWidth={14} fill="none" strokeLinecap="round" />
        </g>
      );
    case "bedroom":
      return (
        <g>
          {Walls}
          <Window x={1180} y={180} w={420} h={300} time={time} />
          <rect x={160} y={600} width={760} height={floorY - 600} rx={20} fill="#5b6fa8" />
          <rect x={160} y={520} width={60} height={floorY - 520} rx={14} fill="#7a5a44" />
          <rect x={240} y={560} width={200} height={70} rx={30} fill="#eef0f6" />
          <rect x={980} y={600} width={120} height={floorY - 600} rx={10} fill="#7a5a44" />
          {/* poster */}
          <rect x={500} y={220} width={200} height={260} rx={8} fill="#c45f7a" opacity={0.8} />
        </g>
      );
    case "livingroom":
      return (
        <g>
          {Walls}
          <Window x={240} y={170} w={440} h={320} time={time} />
          {/* sofa */}
          <rect x={760} y={560} width={760} height={190} rx={40} fill="#a14f4f" />
          <rect x={760} y={500} width={760} height={120} rx={40} fill="#b85c5c" />
          {/* frame */}
          <rect x={1030} y={230} width={240} height={170} rx={8} fill="#e0c48a" opacity={0.85} />
          <rect x={1050} y={250} width={200} height={130} fill="#5f7fb0" />
        </g>
      );
    case "office":
      return (
        <g>
          {Walls}
          {[0, 1, 2].map((i) => (
            <Window key={i} x={180 + i * 560} y={160} w={420} h={300} time={time} />
          ))}
          <rect x={300} y={640} width={1320} height={30} fill="#b7a184" />
          <rect x={340} y={670} width={30} height={floorY - 670} fill="#8a7660" />
          <rect x={1550} y={670} width={30} height={floorY - 670} fill="#8a7660" />
          <rect x={820} y={480} width={280} height={170} rx={10} fill="#1f2330" />
          <rect x={835} y={495} width={250} height={140} fill="#5f86c9" opacity={0.7} />
        </g>
      );
    case "classroom":
      return (
        <g>
          {Walls}
          <rect x={460} y={170} width={1000} height={380} rx={8} fill="#2f5b46" />
          <rect x={440} y={550} width={1040} height={16} fill="#a98d6a" />
          {new Array(3).fill(0).map((_, i) => (
            <rect key={i} x={260 + i * 560} y={680} width={360} height={30} fill="#b7a184" />
          ))}
        </g>
      );
    case "street":
      return (
        <g>
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={day ? P.daySky : P.skyTop} />
              <stop offset="1" stopColor={day ? "#d9ecff" : P.skyBottom} />
            </linearGradient>
          </defs>
          <rect x={0} y={0} width={W} height={H} fill="url(#sky)" />
          {!day && <Stars n={50} />}
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <rect x={i * 420 - 40} y={260 + (i % 2) * 90} width={360} height={floorY - 260 - (i % 2) * 90} fill={day ? "#6f84a8" : "#26304d"} />
              {new Array(6).fill(0).map((__, j) => (
                <rect key={j} x={i * 420 + (j % 3) * 100} y={320 + (i % 2) * 90 + Math.floor(j / 3) * 110} width={60} height={70} fill={(i + j) % 3 === 0 && !day ? P.lampAmber : day ? "#a9c1e3" : "#33405f"} opacity={0.85} />
              ))}
            </g>
          ))}
          <rect x={0} y={floorY} width={W} height={H - floorY} fill="#2b2f3a" />
          {new Array(8).fill(0).map((_, i) => (
            <rect key={i} x={i * 260 + 40} y={floorY + 70} width={140} height={10} fill="#e9e3c9" opacity={0.6} />
          ))}
          {/* street lamp */}
          <rect x={1560} y={300} width={14} height={floorY - 300} fill="#1a1d26" />
          <rect x={1520} y={290} width={94} height={24} rx={10} fill="#1a1d26" />
        </g>
      );
    case "forest":
      return (
        <g>
          <rect x={0} y={0} width={W} height={H} fill={day ? "#8fc0a8" : "#16243a"} />
          {!day && <Stars n={40} />}
          {new Array(9).fill(0).map((_, i) => (
            <g key={i}>
              <rect x={i * 230 + 60} y={420} width={36} height={floorY - 420} fill={day ? "#5b4636" : "#141a26"} />
              <path d={`M ${i * 230 + 78} ${200 + (i % 3) * 40} l 120 260 l -240 0 Z`} fill={day ? "#3f7d55" : "#1c3340"} />
            </g>
          ))}
          <rect x={0} y={floorY} width={W} height={H - floorY} fill={day ? "#557a3f" : "#18261f"} />
        </g>
      );
    case "sky":
      return (
        <g>
          <defs>
            <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={day ? P.daySky : P.skyTop} />
              <stop offset="1" stopColor={day ? "#e3f1ff" : P.skyBottom} />
            </linearGradient>
          </defs>
          <rect x={0} y={0} width={W} height={H} fill="url(#sky2)" />
          {!day && <Stars />}
          {!day && <circle cx={1500} cy={260} r={90} fill="#f3f1e4" />}
          <rect x={0} y={floorY + 40} width={W} height={H} fill={day ? "#6d9a5a" : "#1a2238"} />
        </g>
      );
    case "space":
      return (
        <g>
          <rect x={0} y={0} width={W} height={H} fill="#070a18" />
          <Stars n={140} />
          <circle cx={1450} cy={760} r={380} fill="#2f5fa8" />
          <path d="M 1150 650 q 120 -60 220 10 q 60 50 160 10 q 80 -20 120 40 l 0 200 l -500 0 Z" fill="#3f8f5a" opacity={0.85} />
        </g>
      );
    case "future-city":
      return <FutureCity />;
    case "void":
    default:
      return (
        <g>
          <rect x={0} y={0} width={W} height={H} fill={P.ink} />
          <rect x={0} y={floorY} width={W} height={4} fill="#ffffff" opacity={0.08} />
        </g>
      );
  }
};
