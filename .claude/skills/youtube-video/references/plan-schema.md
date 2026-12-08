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
| more props | alarm (rings + shakes for 2 s), web (corner cobweb with spider; scale 3 for a close-up), vines (grow over 2 s; over the bedroom window use x 0.605, y 0.155, scale 0.72), flying-car, bird |
| prop motion | `drift` (fraction of width per second, negative = left; add `flip: true`), `spin` (clock/alarm hand speed, e.g. 60) |
| prop `glow` | warm halo behind it; lamp/tv/phone/lightbulb also light the room at night |
| text `style` | speech (handwritten, near a character), title (yellow caps), big (huge center word), label (pill tag), counter (`"text": "$0", "to": 1000000` counts up) |
| `effects` | shake, flash, dim, red, blur-in, dusty (old dusty room), timelapse (fast day/night flicker for time passing) |
| sfx `name` | any file in `remotion/public/sfx/` without `.mp3`: alarm, knock, chirp, honk, robot, creak, snore, rewind, whoosh, swoosh, pop, click, tick, ding, chime, boom, thud, riser, heartbeat, sting, glitch, cash, error, door, ambient |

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

## thumbnails.json

Array of 3 ThumbSpec objects (1280×720 still; scene drawn in 1920×1080 coords):

```json
[
  { "setting": "kitchen", "time": "night", "text": "NOBODY REMEMBERS", "textPos": "left",
    "accent": "#ffcf4a",
    "characters": [ { "id": "you", "x": 0.72, "y": 0.98, "scale": 2.0, "mood": "shocked" } ] },
  { "setting": "void", "text": "DAY 1", "textPos": "right", "accent": "#ff4d4d",
    "characters": [ { "id": "you", "x": 0.3, "y": 0.98, "scale": 2.1, "mood": "scared" },
                    { "id": "mom", "x": 0.62, "y": 0.9, "scale": 1.4, "dim": true } ] },
  { "setting": "street", "text": "WHO ARE YOU?", "textPos": "top",
    "characters": [ { "id": "dad", "x": 0.5, "y": 1.0, "scale": 2.2, "mood": "angry" } ],
    "props": [ { "type": "question", "x": 0.85, "y": 0.6, "scale": 1.4 } ] }
]
```
Rules: ≤ 3 words, never just repeat the title, one giant readable face with a clear emotion,
text on the side opposite the face, strong accent glow.
