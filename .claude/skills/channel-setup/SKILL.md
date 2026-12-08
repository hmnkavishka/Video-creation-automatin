---
name: channel-setup
description: One-time setup of a faceless YouTube channel workspace — install Remotion/whisper/ffmpeg, pick the format, find outlier video ideas, learn script rules from a reference channel, test 3 animation styles, pick a voice, and lock everything into CLAUDE.md and channel.json. Use when the user says "set up my channel", "/channel-setup", wants to change the channel's format/style/voice, or wants a fresh list of video ideas.
argument-hint: "[format description] [reference channel URL]"
---

# Channel setup (do once; re-run any step later)

This is the method from "Hey Claude, build me a faceless channel": steps 1–7 done once, so every
video afterwards is one command (`/youtube-video <title>`). Do the steps in order, skipping any that
are already done (check for the files). Explain each step in one sentence as you go.

## 1. Workspace
Run `./setup.sh` (installs Remotion deps, the Remotion agent skills if reachable, faster-whisper,
ffmpeg check, generates the sound-effect library). Then render the sample to prove it works:
`cd remotion && npx remotion still Video ../videos/_test.png --frame=60`.
If Remotion can't download its browser, set `REMOTION_BROWSER` to a local Chrome/Chromium.

## 2. Format
Ask (unless given in `$ARGUMENTS`): the format in a few words — e.g. *"what if" stories told to
the viewer, ~8 minutes*, or *wordless short films*, or *explainers*. Save to `channel.json`
(`format`, `minutes`, `wpm` = 150).

## 3. Ideas (ideas.md)
With vidIQ (connector/MCP) if available, else WebSearch:
find long-form **outlier** videos in this format from the last 6 months (≥3× the channel's normal
views). Work out what the top 20 share: title pattern, topic, length, what the thumbnail shows.
Give 10 original ideas that follow those patterns without copying any video; check search demand
for each. Save a table to `ideas.md`: title · outlier it's based on · that video's views · search
demand · ★ on the 3 strongest. Ask the user which idea they'd watch themselves.

## 4. Script rules (script-rules.md)
Ask for a reference channel link (one making the kind of video they want). Get the transcripts of
its 3 most-viewed long-form videos (vidIQ, or the user pastes them / youtube transcript tools).
Study: how the first 30 s hook, structure and length of each part, sentence length/tone/point of
view, where the twist goes, how videos end. Write clear rules in your own words to
`script-rules.md`. Never copy their lines.
*Wordless films:* describe each scene of the 3 videos instead, and write rules about story beats,
part lengths, on-screen text and endings.

## 5. Voice
If `ELEVENLABS_API_KEY` is set: `python3 tools/tts.py --list-voices`; suggest 4 voices that fit
(name + what it sounds like), say the cost (~1 credit per character; 8 min ≈ 7,000 credits).
Save the chosen `voice_id` (and `eleven_model`) in `channel.json`.
No key: explain how to get one (elevenlabs.io → Profile → API keys) and that the pipeline falls
back to an offline test voice until then. An ElevenLabs MCP connector also works.

## 6. Style tests
Ask the user for a screenshot of the reference channel's thumbnails/frames (optional). Study the
look (animation style, characters, colors, text, pacing) — do NOT copy it. Using the first ~15 s of a
voiceover (make a 40-word test script → `tools/tts.py`), build **3 short test clips in 3 clearly
different styles** by making three variants of `remotion/src/style.ts` palettes + character/room
tweaks (e.g. *Blue Hour* — default; *Warm Dusk Silhouettes*; *Chalk Lines on Black*). Render each
with `tools/render.sh <test-slug> --preview` into `videos/_style-tests/`. Add sound effects that match
what happens on screen. Show all 3 and let the user pick.

## 7. Lock the style (CLAUDE.md)
Write the chosen style into `CLAUDE.md` → "Channel rules" (keep it short and concrete: format,
animation style, characters & cast colors, color table, text style, motion, pacing, sound) and
apply it to `remotion/src/style.ts` so every future video looks the same. Keep the reference
build at `remotion/src/style.ts`; don't invent a new look per video.

## Done
Tell the user: "Setup complete. Make a video with `/youtube-video <title>` or
`./make-video.sh \"<title>\"`. Pick from ideas.md if you need a title."
