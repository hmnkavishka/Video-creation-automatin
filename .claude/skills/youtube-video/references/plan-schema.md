# plan.json and thumbnails.json — the contract with Remotion

Source of truth: `remotion/src/types.ts`. All times are **absolute seconds** in the voiceover.
Coordinates are fractions of the 1920×1080 frame (0..1). Floor line is y = 0.78.

## plan.json

```json
{
  "title": "What If Everyone Forgot You Overnight?",
  "duration": 486.2,
  "audio": "",                      // filled in by tools/render.sh
  "captions": true,                 // word-by-word captions at the bottom
  "music": { "src": "sfx/ambient.mp3", "volume": 0.08 },
  "castColors": { "you": { "body": "#62b862", "legs": "#4f78d6", "hair": "#6b4226" } },  // optional overrides
  "scenes": [
    {
      "start": 0.05, "end": 2.9,
      "note": "You walk into the kitchen, and your mom drops her coffee.",
      "setting": "kitchen", "time": "night",
      "camera": { "zoomFrom": 1.0, "zoomTo": 1.06, "panX": 0.02 },
      "characters": [
        { "id": "you", "x": 0.15, "toX": 0.42, "action": "walk", "mood": "neutral" },
        { "id": "mom", "x": 0.75, "mood": "shocked", "facing": -1 }
      ],
      "props": [ { "type": "lamp", "x": 0.6, "y": 0.35, "at": 0.05 } ],
      "text": [],
      "sfx": [ { "name": "thud", "at": 2.31 } ],
      "effects": []
    },
    {
      "start": 3.47, "end": 4.6, "setting": "kitchen",
      "camera": { "zoomFrom": 1.15, "zoomTo": 1.22 },
      "characters": [ { "id": "mom", "x": 0.6, "mood": "scared", "action": "shake", "facing": -1 } ],
      "text": [ { "text": "Who are you?", "at": 3.47, "style": "speech", "x": 0.72, "y": 0.22 } ],
      "sfx": [ { "name": "sting", "at": 3.47, "volume": 0.4 } ],
      "effects": ["shake"]
    }
  ]
}
```

Scenes are made contiguous by the validator (each `end` = next `start`), so you mostly set `start`.

### Vocabulary

| Field | Values |
|---|---|
| `setting` | kitchen, bedroom, livingroom, street, office, classroom, sky, space, void, forest, future-city (neon towers + flying-car traffic) |
| `time` | night (default, blue-hour grade + real light glows), dusk, day |
| character `id` | robot (boxy robot with tie, glowing eyes; `action: "turn"` tilts its head), you, mom, dad, sister, friend, stranger, boss — or any id + `castColors` entry (`hairStyle`: short/bun/long/bald/spiky, `glasses`) |
| `mood` | neutral, happy, sad, scared, shocked, angry, thinking, sleeping, sleepy (one eye open) |
| `action` | idle (breathing), walk (x → toX over the shot), jump, shake (fear), wave, fall, turn, snooze (lying + slaps the alarm over its head), reach, lie (lying down — in `bedroom` use x≈0.44, y≈0.6 to lie on the bed (x = feet, head toward the pillow); the bedroom already has a bed, don't add a `bed` prop there) |
| growth | `hairLong` 0..1 (grown-out hair), `beard` 0..1 (1 = reaches the floor), `nest: true` (bird's nest with a bird on the head) |
| `facing` | 1 (right) or -1 (left) |
| `dim` | true = dark silhouette (someone standing against a light) |
| `scale` | 1 normal; 1.6–2.2 for close-ups (move y to ~0.95 so the head is in frame) |
| prop `type` | lamp, tv, phone, clock, dog, cat, heart, question, exclamation, money, door, bed, tree, car, globe, lightbulb, skull, calendar, arrow-up, arrow-down, x-mark, check |
| more props | alarm (rings + shakes for 2 s), web (corner cobweb with spider; scale 3 for a close-up), vines (grow over 2 s; over the bedroom window use x 0.605, y 0.155, scale 0.72), flying-car, bird, chips (crinkly snack bag, wobbles in), chips-open, jar (cookie jar), salsa, icecream (tub + spoon), payslip (`label`: amount printed on it, e.g. "+3%"), cart (full shopping cart) |
| prop motion | `drift` (fraction of width per second, negative = left; add `flip: true`), `spin` (clock/alarm hand speed, e.g. 60) |
| prop `glow` | warm halo behind it; lamp/tv/phone/lightbulb also light the room at night |
| text `style` | speech (handwritten, near a character), title (yellow caps), big (huge center word), label (pill tag), counter (`"text": "$0", "to": 1000000` counts up) |
| `chart` | data chart on a glowing screen panel (one per scene). `type`: `bars` (`bars: [{label, value, color, at, display?}]`, `max`), `line` (`series: [{label, color, points: [[x,y]…], at, drawSec}]`, `xRange`, `yRange`, `yTicks`, `yPrefix`/`ySuffix`, `xLabels: [{x,label}]`, `baseline`, `marks: [{x,y,label,at,color,below}]`), `formula` (`lines: [{text, at, color, size}]`). Box `x,y,w,h` (default 0.1, 0.13, 0.8, 0.64; keep y+h ≤ 0.8), `title`, `note` (small source line). Colors: warm, cool, accent, danger, green or hex. |
| `effects` | shake, flash, dim, red, blur-in, dusty (old dusty room), timelapse (fast day/night flicker for time passing) |
| sfx `name` | any file in `remotion/public/sfx/` without `.mp3`: alarm, knock, chirp, honk, robot, creak, snore, rewind, crinkle, crunch, rip, bark, caralarm, whoosh, swoosh, pop, click, tick, ding, chime, boom, thud, riser, heartbeat, sting, glitch, cash, error, door, ambient |

### Shot-design rules
- New shot on every sentence; text appears on its word (`at` = word start).
- Keep text away from faces: characters' heads are around y 0.45–0.55 at scale 1. Put speech at
  y 0.15–0.3 above/near the speaker, big/title text at y 0.35–0.45 when no one is centered.
- Captions occupy y > 0.82 — don't place text there.
- Max ~8 words of on-screen text; usually 1–4.
- Close-up = same character, `scale` 1.8, `y` 0.98, camera zoom 1.0→1.08.
- Use `void` + `big` text for punchy beats ("ZERO.", "DAY 1"), `space`/`sky` for scale/cosmic
  ideas, `counter` for numbers, `x-mark`/`check` for lists of rules.
- Twist moment: `flash` or `shake` + `boom`/`sting`, a mood change, maybe `red`.

## thumbnails.json — channel thumbnail style (REQUIRED look)

Every thumbnail must look like `thumbnail-reference.webp` (in this folder — open it before
writing thumbnails.json). The `Thumbnail` component in `remotion/src/Thumbnail.tsx` already draws
the style; you only choose the words, the scene and the character.

**The look**
- Huge, chunky, slightly tilted text (Montserrat Black) in **2–4 stacked lines**, white with
  **one yellow line**, thick dark outline + drop shadow, yellow burst lines beside it.
- Text on the LEFT (~55% of the width), big character close-up on the RIGHT.
- The background room/scene is softly blurred; a warm lamp (or neon) glow behind.
- The character is sharp, very large and cropped at the bottom: `scale` 2.6–2.8, `y` 1.25–1.3,
  `x` 0.75–0.8, with a strong readable expression (shocked / scared / sleepy / angry), plus the
  video's signature details (beard, nest, props…).
- No boring layouts: never small text, never plain single-line labels, never a tiny character.

**The words**
- Use the title's hook phrase (it's fine to repeat the title's key words): 2–5 words.
- Break into lines yourself: `\n` = new line, `*…*` = the yellow line. Put the number or the
  most surprising word on the yellow line. Keep each line ≤ 9 characters when possible.

```json
[
  { "setting": "bedroom", "time": "night", "text": "JUST\n*5 MORE*\nMINUTES", "textPos": "left",
    "props": [ { "type": "lamp", "x": 0.545, "y": 0.6 }, { "type": "vines", "x": 0.605, "y": 0.155, "scale": 0.72 } ],
    "characters": [ { "id": "you", "x": 0.77, "y": 1.27, "scale": 2.75, "mood": "shocked", "hairLong": 1, "beard": 0.75, "nest": true } ] },
  { "setting": "future-city", "text": "*100 YEARS*\nLATER", "textPos": "left", "accent": "#7fe8ff",
    "characters": [ { "id": "robot", "x": 0.7, "y": 1.08, "scale": 1.75, "facing": -1, "mood": "shocked" },
                    { "id": "you", "x": 0.9, "y": 1.27, "scale": 2.4, "mood": "shocked" } ] },
  { "setting": "bedroom", "time": "night", "text": "SNOOZE\n*AGAIN?*", "textPos": "left",
    "props": [ { "type": "lamp", "x": 0.545, "y": 0.6 } ],
    "frontProps": [ { "type": "alarm", "x": 0.58, "y": 0.97, "scale": 1.4 } ],
    "characters": [ { "id": "you", "x": 0.79, "y": 1.27, "scale": 2.75, "mood": "sleepy" } ] }
]
```
Fields: `props` are drawn in the blurred background, `frontProps` sharp in front; `accent` = glow
color (default warm lamp); `blur` (default 6); `burst: false` hides the yellow lines.
Make 3 different concepts (different moment / emotion / words) so YouTube can A/B test them.
After rendering, LOOK at all 3 PNGs: text must be readable at phone size, never covering the face,
burst not clipped, character's face big and clear. Fix and re-render if not.
