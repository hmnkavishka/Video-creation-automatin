# Faceless Channel: Claude + Remotion

Give a title and get back a finished animated YouTube video, 3 thumbnails, and the title,
description, chapters and tags. This follows the method from *"Hey Claude, Build Me a 400$/Day
Faceless Channel"*, packaged as Claude Code skills plus a one-command automation.

## 1. Install (once)
Requirements: Node 18+, Python 3.10+, ffmpeg, Claude Code.
```bash
cd faceless-channel
./setup.sh
cp .env.example .env      # optional: add ELEVENLABS_API_KEY
```

## 2. Set up your channel (once, inside Claude Code)
```
/channel-setup
```
Claude walks you through the format, outlier video ideas (`ideas.md`), script rules learned from a
reference channel (`script-rules.md`), the voice, and 3 style tests. Then it locks the style into
`CLAUDE.md`. You can skip this: the defaults ("what if" stories, 8 min, Blue Hour style) work out of the box.

## 3. Make a video from a title
Interactive (Claude stops twice for your OK):
```
/youtube-video What If You Never Needed Sleep Again?
```
Fully automatic, from your terminal:
```bash
./make-video.sh "What If You Never Needed Sleep Again?"
./make-video.sh "What If The Moon Disappeared?" --minutes 5
./make-video.sh -f titles.txt          # batch: one title per line
```
Output goes to `videos/<slug>/`: `video.mp4`, `thumbnails/thumbnail-1..3.png`, `youtube.md`
(titles, description, chapters, tags, upload settings), plus `script.md`, `plan.json`, and so on.

## Voices
| Option | Cost | Quality | Setup |
|---|---|---|---|
| ElevenLabs | paid credits (~1 per character) | best, exact word timestamps | `ELEVENLABS_API_KEY` in `.env` |
| VoxCPM2 (open-source engine behind "Freeelevenlabs") | free, unlimited, offline | very good, voice cloning | `pip install voxcpm soundfile` (NVIDIA GPU recommended, ~5 GB model) |
| espeak-ng | free | robotic, testing only | `apt/brew install espeak-ng` |

`tools/tts.py` picks ElevenLabs if a key is set, otherwise VoxCPM if installed, otherwise espeak.
You can force one with `--provider`, or set `tts_provider` in `channel.json`. With VoxCPM, the
first run creates `voices/narrator.wav`, and every video reuses it so the channel keeps one voice.
To use your own voice instead, pass `--clone my_voice.wav` (5–20 s of clean speech). Only clone
voices you have the rights to.

Recorded the voiceover yourself? Save it as `videos/<slug>/voiceover.mp3` and run
`python3 tools/transcribe.py videos/<slug>/voiceover.mp3` to get the word timings.

## Tools
| Command | What it does |
|---|---|
| `python3 tools/tts.py <script.md>` | voiceover.mp3 + words.json |
| `python3 tools/validate_plan.py videos/<slug>` | checks and auto-fixes plan.json |
| `tools/render.sh <slug> --check` | one still per shot (for review) |
| `tools/render.sh <slug> --preview` | fast half-res preview.mp4 |
| `tools/render.sh <slug>` | final video.mp4 + thumbnails |
| `tools/render.sh <slug> --thumbs` | thumbnails only |
| `cd remotion && npx remotion studio` | live preview editor |

## Changing the look
Edit `remotion/src/style.ts` (colors, cast) and `remotion/src/components/` (rooms, props,
characters), or ask Claude: "add a hospital setting" / "make the style warmer". Update `CLAUDE.md`
so every future video follows the change.

## Optional connectors
- **vidIQ** MCP: real outlier, keyword and title scores. Without it, Claude uses web search.
- **ElevenLabs** MCP: works as an alternative to the API key.
