# youtube.md — template

Write `videos/<slug>/youtube.md` exactly in this shape so it can be pasted into YouTube Studio.

```markdown
# <recommended title>

## Title options
| # | Title | Score | Why |
|---|---|---|---|
| 1 | What If Everyone Forgot You Overnight? | 82 | exact phrase people search; curiosity + personal stakes |
| 2 | ... | | |
**Recommended:** #1

## Thumbnails
- thumbnails/thumbnail-1.png — "NOBODY / *REMEMBERS*" — shocked close-up in the dark kitchen (recommended)
- thumbnails/thumbnail-2.png — ...
- thumbnails/thumbnail-3.png — ...
Tip: upload all 3 to YouTube's "Test & compare" (thumbnail A/B test).

## Description
<line 1: hook — a question or bold statement, ≤ 100 chars, no title repeat>
<line 2: the promise — what they'll see>

<2–3 sentence summary in plain words, includes the main keyword phrase once naturally>

Chapters
0:00 <name>
0:38 <name>
...

#whatif #animation #<topic>

Narration voice is AI-generated. Story and animation made for this channel.

## Tags
what if, what if everyone forgot you, ... (≤ 500 characters total)

## Upload settings
- Category: Film & Animation (or Entertainment / Education to match the channel)
- Made for kids: No
- Altered or synthetic content: Yes only if it shows realistic people/events that didn't happen; stylized animation with an AI voice → follow YouTube's current guidance (usually "No" for clearly animated fiction, but disclose the AI voice in the description).
- Language: English · Captions: auto + upload words.json-based SRT if wanted
- End screen: link the best-performing previous video
```

## Title rules
- 40–60 characters, the core phrase first ("What If ..."), one curiosity gap.
- Follow outlier patterns found in brief.md (question form, "Day X", "Every ...", numbers).
- Also try the idea-playbook patterns: "A Day in the Life of ___", "The Truth About ___",
  "24 Hours as ___", one CAPS word for emphasis (REALLY).
- No clickbait the video doesn't pay off within the first minute.

## Scoring (when vidIQ is not available)
Score 0–100 = search demand (is this a phrase people type?) 35 + curiosity gap 25 + clarity
(understood in 1 second) 20 + emotional stake 20. Give the one-line reason.

## Chapters
From plan.json: group scenes into 5–8 story beats (cold open, the question, rules, escalations,
twist, ending). Timestamps = start of the first scene of each beat, formatted m:ss. First = 0:00.
Each chapter ≥ 10 seconds.
