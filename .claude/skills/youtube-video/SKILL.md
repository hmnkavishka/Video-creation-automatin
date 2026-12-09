---
name: youtube-video
description: Make a complete faceless animated YouTube video from just a title — script, voiceover, word-timed Remotion animation, 3 thumbnails, and the YouTube title/description/tags/chapters. Use whenever the user gives a video title or idea and wants the video made ("make a video: What If ...", "/youtube-video <title>", "new video about ..."), or asks for thumbnails/description for a video in videos/.
argument-hint: "<video title or idea>  [--minutes N] [--auto]"
---

# YouTube faceless video: title → finished upload package

You turn ONE title into a ready-to-upload folder:

```
videos/<slug>/
  brief.md          research: outliers, angle, hook
  script.md         narrator words only
  voiceover.mp3     narration
  words.json        exact time of every word
  plan.json         shot list: one new visual per sentence, timed to words
  checks/           one still per scene (you look at these)
  video.mp4         final 1920x1080 30fps render
  thumbnails.json   3 thumbnail specs
  thumbnails/       thumbnail-1..3.png (1280x720)
  youtube.md        5 scored titles, description, chapters, tags, upload settings
```

Work from the project root (the folder with `CLAUDE.md`, `channel.json`, `remotion/`, `tools/`).
**Read `CLAUDE.md` and `channel.json` first** — they hold the channel's locked style, format, voice
and length. If `script-rules.md` exists, it is the law for how scripts are written.
If `channel.json` is missing, tell the user to run `/channel-setup` once (or continue with defaults:
second-person "what if" story, 3 minutes, Blue Hour style).

Arguments: `$ARGUMENTS` — the title (required). `--minutes N` overrides length. `--auto` (or when
running headless via `make-video.sh`) means: never stop to ask, choose sensibly and keep going.
Otherwise pause at the two checkpoints marked ⏸ for the user's OK.

## Step 0 — Folder
Slug = lowercase title, words joined by `-`, max 60 chars, no punctuation.
`mkdir -p videos/<slug>`. If the folder already has files, resume from the first missing artifact
instead of starting over.

## Step 1 — Research (brief.md)
Goal: make this title win the click and the first 30 seconds.
- If a **vidIQ** connector/MCP is available: look up outlier videos (≥3× their channel's normal views,
  last 6 months) on this topic/format, keyword search volume & competition for the title phrase, and
  the titles/thumbnails of the top 10 outliers.
- Else use WebSearch for "<topic> youtube" and similar popular videos; note title patterns.
- Read `references/idea-playbook.md`: choose ONE hook formula (reality check / time crunch /
  struggle → payoff) and, if the title is about a role, routine or day, the "24 hours" arc.
  Adapt them to the channel's format — never change the format itself.
- Write `brief.md`: the hook formula used, the core promise of the title, the viewer's burning question, 3 angles → pick
  one, the hook (first 2 sentences), the twist and where it lands (~70% through), the ending, and
  any real facts needed (with sources). Keep it under 300 words.

## Step 2 — Script (script.md)
Follow `script-rules.md` if present, otherwise `references/script-guide.md`.
- Length = minutes × wpm (channel.json, currently 3 × 150 = 450 words). Stay within ±8%.
- Narrator words ONLY: no headings, scene directions, emojis, or speaker labels.
- Every real fact must be true — verify anything you're not certain of (WebSearch) or cut it.
- Short sentences (most ≤ 12 words), present tense, second person "you" unless the format says otherwise.
- First line pays off the title immediately. Title question answered/escalated by ~0:40.
⏸ Show the hook + word count + estimated length. (In `--auto`, skip the pause.)

## Step 3 — Voiceover (voiceover.mp3 + words.json)
```bash
python3 tools/tts.py videos/<slug>/script.md --estimate   # length & credit cost
python3 tools/tts.py videos/<slug>/script.md              # ElevenLabs if ELEVENLABS_API_KEY set
```
- Voice comes from `channel.json` `voice_id`. If none is set and not `--auto`: run
  `python3 tools/tts.py --list-voices`, propose 4 that fit the story (warm/storyteller), tell the
  credit cost, ⏸ wait for a pick, then save it to channel.json.
- An **ElevenLabs MCP/connector** is also fine: generate the mp3 with it, save as
  `voiceover.mp3`, then run `python3 tools/transcribe.py videos/<slug>/voiceover.mp3` for words.json.
- **Free option — VoxCPM** (open-source engine behind "Freeelevenlabs"/Creative Audio AI):
  `python3 tools/tts.py videos/<slug>/script.md --provider voxcpm` (auto-selected when no
  ElevenLabs key and `voxcpm` is installed). Unlimited, offline, best on an NVIDIA GPU. The channel
  voice is fixed in `voices/narrator.wav`; `--clone my_voice.wav` uses a voice the user owns.
  Only clone voices the user has the rights to.
- With neither, tts.py falls back to an offline robotic voice — fine for testing; tell the user the
  final upload needs a real voice.

## Step 4 — Shot plan (plan.json)
Read `references/plan-schema.md` (the full contract and visual vocabulary) before writing.
- Read `words.json`. Find each sentence's first word time.
- **One new shot per sentence** (split long sentences into 2 shots). Every scene `start` = the
  start time of the word it belongs to. Text and sound effects land on the exact word (`at`).
- Use CLAUDE.md's cast, settings, colors. Keep characters consistent (same `id` = same person).
- Vary shots: change camera (zoomFrom/zoomTo, panX), setting, mood, action; ~20% of shots use a
  big word/title/counter; sfx on reveals (whoosh on cuts to a new place, pop on text, boom/sting
  on the twist, tick for time, heartbeat for tension, cash for money). Don't overdo sfx:
  roughly one every 2–3 shots.
- Add `"music": {"src": "sfx/ambient.mp3", "volume": 0.08}` unless CLAUDE.md says no music.
- Validate: `python3 tools/validate_plan.py videos/<slug>` → fix every ERROR and most warnings.
⏸ Show a 10-line summary of the plan (number of shots, scenes, where the twist is). (`--auto`: skip.)

## Step 5 — Check your own frames
```bash
tools/render.sh <slug> --check
```
Look at the stills in `videos/<slug>/checks/` (open several, especially text-heavy and twist shots).
Fix anything wrong: text covering a face or cut off, characters off-screen or overlapping, text
over captions (y > 0.8), wrong mood for the line, two shots in a row looking identical. Re-check
the shots you changed.

## Step 6 — Render
```bash
tools/render.sh <slug>          # video.mp4 (+ thumbnails if thumbnails.json exists)
```
3 minutes ≈ 5,400 frames; this takes several minutes. Run it in the background if you can and do step 7
meanwhile. Afterwards confirm with `ffprobe` that duration ≈ voiceover duration and audio exists.

## Step 7 — Titles, thumbnails, description (youtube.md + thumbnails.json)
Read `references/youtube-metadata.md`.
- 5 titles that follow the outlier patterns from brief.md and the title patterns in
  `references/idea-playbook.md`; score each (vidIQ score if available,
  else your 0–100 estimate with a one-line reason). Keep the user's title as option 1 unless a
  variant is clearly stronger — recommend one.
- `thumbnails.json`: 3 different concepts in the **channel thumbnail style** — read the
  "thumbnails.json" section of plan-schema.md and look at `references/thumbnail-reference.webp`
  first. Huge tilted 2–4-line text (one yellow line) from the title's hook on the left, big sharp
  close-up character on the right, blurred background. Never a plain/boring layout. Each concept
  built from a character/moment in the video,
  one strong emotion, high contrast. Then `tools/render.sh <slug> --thumbs` and look at all 3 PNGs;
  fix and re-render any that are weak (text unreadable at small size, face not visible).
- Description: first 2 lines = hook (shown above the fold), then a 2–3 sentence summary,
  chapters from plan.json scene times (first one 0:00, ≥ 3 chapters, each ≥ 10 s),
  3–5 hashtags, and a disclosure line if the channel uses AI voices.
- Tags (≤ 500 chars total), category, "made for kids: No", altered/synthetic content flag guidance.

## Step 8 — Hand-off
Reply with: the folder path, video length, recommended title, the 3 thumbnails, and anything the
user must do by hand (real voice, upload). Keep it short.

## Rules
- Never copy another channel's scripts, characters, or thumbnails — learn patterns, write originals.
- Don't invent new visual styles per video; reuse the components in `remotion/src`. If a story
  truly needs a new prop/setting, add it to `remotion/src/components` (and to
  `tools/validate_plan.py` + plan-schema.md) in the same style.
- If something fails (render error, missing key), fix it or say exactly what is blocked.
