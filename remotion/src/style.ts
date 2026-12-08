// Default channel look ("Blue Hour"). Edit these values — or let the
// channel-setup skill rewrite them — to change every future video at once.

export const W = 1920;
export const H = 1080;
export const LETTERBOX = 62; // px bars top & bottom
export const FLOOR_Y = 0.78; // ground line as fraction of height

export const palette = {
  wallTop: "#3b4a6b",
  wallBottom: "#323f5c",
  navy: "#252d45",
  floor: "#5a4334",
  floorDark: "#2e231d",
  lampAmber: "#ffb46a",
  bulb: "#fff1cc",
  cool: "#7f9fe0",
  skyTop: "#141c3a",
  skyBottom: "#33467a",
  dayWall: "#8fa6c9",
  daySky: "#9cc3ef",
  ink: "#0e1222",
  paper: "#f4efe6",
  accent: "#ffcf4a",
  danger: "#ff4d4d",
};

export type CastColor = { body: string; legs: string; hair: string; skin?: string; hairStyle?: "short" | "bun" | "long" | "bald" | "spiky"; glasses?: boolean };

export const defaultCast: Record<string, CastColor> = {
  you: { body: "#62b862", legs: "#4f78d6", hair: "#6b4226" },
  mom: { body: "#f07a66", legs: "#c95a4a", hair: "#3a2a20", hairStyle: "bun" },
  dad: { body: "#4f78d6", legs: "#b8a36a", hair: "#2a2a2a", glasses: true },
  sister: { body: "#a689e0", legs: "#5a4a8a", hair: "#7a4a2a", hairStyle: "long" },
  friend: { body: "#e8b04a", legs: "#3d4f7a", hair: "#1f1f1f", hairStyle: "spiky" },
  stranger: { body: "#7a7f8c", legs: "#3c3f47", hair: "#151515" },
  boss: { body: "#2f3440", legs: "#2f3440", hair: "#9a9a9a", hairStyle: "bald", glasses: true },
};

export const fonts = {
  display: "Anton, Impact, sans-serif",
  hand: "Caveat, 'Comic Sans MS', cursive",
  ui: "Inter, Arial, sans-serif",
};
