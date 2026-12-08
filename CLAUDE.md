# Channel rules: Blue Hour

Every video on this channel is a "what if" story told to the viewer ("you"), animated in the
**Blue Hour** style. The reference build is `remotion/src/` (style.ts + components). Reuse its
pieces; don't invent a new look per video. Re-run `/channel-setup` to change any of this.

## Workflow
- New video from a title: use the `youtube-video` skill (`/youtube-video <title>`), or headless:
  `./make-video.sh "<title>"`.
- Pipeline: brief.md → script.md → voiceover.mp3 + words.json (tools/tts.py) → plan.json →
  check frames → video.mp4 → thumbnails → youtube.md. All files live in `videos/<slug>/`.
- Settings live in `channel.json` (format, minutes, wpm, voice_id, model).

## Format
- 1920 × 1080, 30 fps, rendered with Remotion. Voiceover first, picture timed to it.
- Word times come from `words.json` (ElevenLabs timestamps or `tools/transcribe.py`).
  Every shot, text and sound lands on the word it belongs to.
- About 3 minutes (~450 words at 150 wpm). One new shot per sentence.

## Animation style
- Flat 2D shapes with no outlines and no shading on the shapes themselves.
- The whole scene is graded down to blue hour: navy multiply over everything at night.
- Lit only by real lights in the scene — window, lamp, TV, phone, street lamp — added on top,
  so things near a light glow and corners stay dark. Dust drifts through the light.
- People can stand as dark silhouettes against a light (`dim: true`).
- Soft contact shadows under everyone. Letterbox bars (62 px) top and bottom, dark vignette.

## Characters
- Simple and rounded: big round head (~1/5 of body height), capsule body, short arms and legs,
  mitten hands. Dot eyes (arcs when happy, white rings when shocked/scared), no nose, mouth shows mood.
- Main cast: **you** (green sweater, blue trousers, brown hair), **mom** (coral, bun),
  **dad** (blue, khaki, glasses), **sister** (lilac, long hair), **friend** (mustard, spiky),
  **stranger** (grey), **boss** (charcoal, bald, glasses).
- Everyone keeps the same colors and design in every scene and every video.

## Colors
| Use | Color |
|---|---|
| Walls | deep navy `#3b4a6b` → `#323f5c` (night grade `#252d45`) |
| Floor | dark wood `#5a4334` → `#2e231d` |
| Lamplight | warm amber `#ffb46a`, bulb `#fff1cc` |
| Window, TV, moonlight | cool blue `#7f9fe0` |
| Night sky | `#141c3a` → `#33467a` |
| Accent text | yellow `#ffcf4a`, danger `#ff4d4d` |

## Text
- Speech/thoughts: handwritten (Caveat), white, near the speaker, pops in on its word.
- Punch words: Anton caps (`big`, `title`), counters for numbers.
- Captions: bottom, Inter ExtraBold, current word in yellow.

## Motion & pacing
- Slow push-in on every shot (zoom 1.00 → 1.04–1.08), occasional pan.
- Hard cut on each sentence; `flash`/`shake` only for big moments.
- Characters breathe when idle; walk, jump, shake, fall when the line says so.

## Sound
- Voiceover on top. Quiet ambient pad (`sfx/ambient.mp3`, volume ~0.08).
- SFX on the exact word: whoosh (new place), pop (text), tick (time), heartbeat (tension),
  boom/sting (twist), cash (money), door, ding/chime (good news). ~1 per 2–3 shots.

## Thumbnails
- Always the channel style shown in `.claude/skills/youtube-video/references/thumbnail-reference.webp`:
  huge chunky tilted text in 2–4 stacked lines (white + one yellow line, thick dark outline,
  yellow burst lines) on the left; a big, sharp, bottom-cropped character close-up with a strong
  expression on the right; softly blurred background with a warm glow.
- Text = the title's hook (2–5 words), e.g. `JUST / 5 MORE / MINUTES`. No boring layouts.

## Never
- Copy another channel's scripts, characters, art or thumbnails.
- Put text over a face or inside the caption area (y > 0.82).
