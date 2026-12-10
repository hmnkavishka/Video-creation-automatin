import type { CastColor } from "./style";
// Shared data contract between Claude (who writes plan.json / thumbnails.json)
// and Remotion (who renders them). Keep this in sync with
// .claude/skills/youtube-video/references/plan-schema.md

export type Mood = "neutral" | "happy" | "sad" | "scared" | "shocked" | "angry" | "thinking" | "sleeping" | "sleepy";
export type Action = "idle" | "walk" | "jump" | "shake" | "wave" | "fall" | "turn" | "lie" | "reach" | "snooze";

export type Setting =
  | "kitchen"
  | "bedroom"
  | "livingroom"
  | "street"
  | "office"
  | "classroom"
  | "sky"
  | "space"
  | "void"
  | "forest"
  | "future-city";

export type PropType =
  | "lamp"
  | "tv"
  | "phone"
  | "clock"
  | "dog"
  | "cat"
  | "heart"
  | "question"
  | "exclamation"
  | "money"
  | "door"
  | "bed"
  | "tree"
  | "car"
  | "globe"
  | "lightbulb"
  | "skull"
  | "calendar"
  | "arrow-up"
  | "arrow-down"
  | "x-mark"
  | "check"
  | "alarm"
  | "web"
  | "vines"
  | "flying-car"
  | "bird"
  | "chips"
  | "chips-open"
  | "jar"
  | "salsa"
  | "icecream"
  | "payslip"
  | "cart";

export type CharacterSpec = {
  id: string; // must match a key in castColors (or be any string -> default colors)
  x: number; // 0..1 horizontal position (center of feet)
  toX?: number; // for action "walk": where they end
  y?: number; // 0..1 ground line (default = floor line)
  scale?: number; // 1 = normal
  mood?: Mood;
  action?: Action;
  facing?: 1 | -1;
  dim?: boolean; // silhouette (stays dark against a light)
  hairLong?: number; // 0..1 grown-out hair (1 = past the shoulders, covering the face edges)
  beard?: number; // 0..1 beard length (1 = reaches the floor and pools there)
  nest?: boolean; // bird's nest with a bird on the head
};

export type PropSpec = {
  type: PropType;
  x: number;
  y: number;
  scale?: number;
  glow?: boolean;
  at?: number; // absolute seconds when it pops in (default: scene start)
  drift?: number; // horizontal movement, fraction of frame width per second (flying cars etc.)
  spin?: number; // clock: hand speed multiplier (e.g. 40 = time flying by)
  flip?: boolean; // mirror horizontally
  label?: string; // payslip: the amount printed on it (e.g. "+3%")
};

// Data chart drawn on a glowing screen panel (Blue Hour style). Box = fractions of the frame.
export type ChartSpec = {
  type: "bars" | "line" | "formula";
  at?: number; // when the panel appears (default: scene start)
  x?: number; y?: number; w?: number; h?: number; // default 0.1, 0.13, 0.8, 0.64
  title?: string;
  note?: string; // small source line, bottom right
  // bars
  bars?: { label: string; value: number; color?: string; at?: number; display?: string; prefix?: string; suffix?: string; decimals?: number }[];
  max?: number;
  // line
  series?: { label?: string; color?: string; points: [number, number][]; at?: number; drawSec?: number }[];
  xRange?: [number, number];
  yRange?: [number, number];
  yTicks?: number[];
  yPrefix?: string;
  ySuffix?: string;
  xLabels?: { x: number; label: string }[];
  baseline?: number;
  marks?: { x: number; y: number; label: string; at?: number; color?: string; below?: boolean; dx?: number; size?: number }[];
  // formula
  lines?: { text: string; at?: number; color?: string; size?: number; font?: "display" | "ui" }[];
};

export type TextSpec = {
  text: string;
  at?: number; // absolute seconds when it appears (default: scene start)
  style?: "speech" | "title" | "big" | "label" | "counter";
  x?: number; // 0..1
  y?: number; // 0..1
  color?: string;
  to?: number; // for "counter": animate number from text -> to
};

export type SfxSpec = { name: string; at: number; volume?: number };

export type Scene = {
  start: number; // seconds
  end: number; // seconds
  setting: Setting;
  time?: "night" | "day" | "dusk";
  camera?: { zoomFrom?: number; zoomTo?: number; panX?: number; panY?: number };
  characters?: CharacterSpec[];
  props?: PropSpec[];
  text?: TextSpec[];
  sfx?: SfxSpec[];
  effects?: ("shake" | "flash" | "dim" | "red" | "blur-in" | "dusty" | "timelapse")[];
  chart?: ChartSpec;
  note?: string; // the sentence this scene illustrates (ignored by renderer, useful for review)
};

export type Word = { word: string; start: number; end: number };

export type Plan = {
  title: string;
  format?: "landscape" | "vertical"; // vertical = 1080x1920 for TikTok/Shorts/Reels
  hook?: string; // vertical: short text pinned at the top (default: title)
  fps?: number;
  duration: number; // seconds (>= last word end)
  audio: string; // path inside remotion/public, e.g. "v/my-slug/voiceover.mp3"
  music?: { src: string; volume?: number };
  captions?: boolean;
  castColors?: Record<string, CastColor>;
  scenes: Scene[];
  words?: Word[]; // merged in by tools/render.sh from words.json
};

export type ThumbSpec = {
  setting: Setting;
  time?: "night" | "day" | "dusk";
  // 2–4 stacked lines of the title's hook. "JUST\n*5 MORE*\nMINUTES": \n = new line,
  // *…* = yellow line. Plain text is split automatically (the number line goes yellow).
  text: string;
  textColor?: string;
  accent?: string; // lamp/glow color behind the scene
  textPos?: "left" | "right" | "top"; // "top" is treated as "left"
  characters?: CharacterSpec[]; // sharp foreground close-up (scale ~1.9–2.4, y ~1.05)
  props?: PropSpec[]; // background props (blurred with the room)
  frontProps?: PropSpec[]; // props drawn sharp in front (e.g. vines framing the head)
  blur?: number; // background blur in px (default 6)
  burst?: boolean; // yellow action lines next to the text (default true)
  castColors?: Plan["castColors"];
};
