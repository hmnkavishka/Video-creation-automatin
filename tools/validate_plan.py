#!/usr/bin/env python3
"""
Check (and gently auto-fix) videos/<slug>/plan.json against words.json before
rendering. Prints problems Claude should fix; exits 1 on hard errors.

  python3 tools/validate_plan.py videos/<slug>
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SETTINGS = {"kitchen", "bedroom", "livingroom", "street", "office", "classroom", "sky", "space", "void", "forest", "future-city"}
PROPS = {"chips", "chips-open", "jar", "salsa", "icecream", "lamp", "tv", "phone", "clock", "dog", "cat", "heart", "question", "exclamation", "money", "door", "bed",
         "tree", "car", "globe", "lightbulb", "skull", "calendar", "arrow-up", "arrow-down", "x-mark", "check", "alarm", "web", "vines", "flying-car", "bird", "payslip", "cart"}
MOODS = {"neutral", "happy", "sad", "scared", "shocked", "angry", "thinking", "sleeping", "sleepy"}
ACTIONS = {"idle", "walk", "jump", "shake", "wave", "fall", "turn", "lie", "reach", "snooze"}
TEXT_STYLES = {"speech", "title", "big", "label", "counter"}
EFFECTS = {"shake", "flash", "dim", "red", "blur-in", "dusty", "timelapse"}


def main():
    folder = Path(sys.argv[1])
    plan_p = folder / "plan.json"
    plan = json.loads(plan_p.read_text())
    words = json.loads((folder / "words.json").read_text()) if (folder / "words.json").exists() else []
    sfx = {p.stem for p in (ROOT / "remotion/public/sfx").glob("*.mp3")}
    errors, warns, fixed = [], [], []

    scenes = sorted(plan.get("scenes", []), key=lambda s: s["start"])
    if not scenes:
        errors.append("plan has no scenes")
    last_word = words[-1]["end"] if words else 0
    want = round(max(last_word + 0.8, plan.get("duration", 0)), 2)
    if plan.get("duration") != want:
        plan["duration"] = want
        fixed.append(f"duration -> {want}s")

    if scenes and scenes[0]["start"] > 0:
        scenes[0]["start"] = 0
        fixed.append("first scene now starts at 0")
    for i, s in enumerate(scenes):
        nxt = scenes[i + 1]["start"] if i + 1 < len(scenes) else plan["duration"]
        s["end"] = nxt  # make scenes contiguous (end is optional in plan.json)
        tag = f"scene {i} @{s['start']:.2f}s"
        if s["end"] - s["start"] < 0.4:
            warns.append(f"{tag}: very short ({s['end'] - s['start']:.2f}s)")
        if s["end"] - s["start"] > 9:
            warns.append(f"{tag}: long static shot ({s['end'] - s['start']:.1f}s) — add a new visual for each sentence")
        if s.get("setting") not in SETTINGS:
            errors.append(f"{tag}: unknown setting {s.get('setting')!r}")
        for c in s.get("characters", []):
            if c.get("mood", "neutral") not in MOODS:
                errors.append(f"{tag}: unknown mood {c.get('mood')!r}")
            if c.get("action", "idle") not in ACTIONS:
                errors.append(f"{tag}: unknown action {c.get('action')!r}")
            if not 0 <= c.get("x", 0.5) <= 1:
                warns.append(f"{tag}: character x out of 0..1")
        for p in s.get("props", []):
            if p.get("type") not in PROPS:
                errors.append(f"{tag}: unknown prop {p.get('type')!r}")
        for t in s.get("text", []):
            if t.get("style", "speech") not in TEXT_STYLES:
                errors.append(f"{tag}: unknown text style {t.get('style')!r}")
            if len(t.get("text", "").split()) > 8:
                warns.append(f"{tag}: on-screen text over 8 words: {t['text'][:40]!r}")
            at = t.get("at", s["start"])
            if not s["start"] - 0.01 <= at <= s["end"]:
                warns.append(f"{tag}: text 'at' {at} outside scene")
            if t.get("y", 0.3) > 0.8:
                warns.append(f"{tag}: text y>{0.8} collides with captions")
        ch = s.get("chart")
        if ch:
            if ch.get("type") not in {"bars", "line", "formula"}:
                errors.append(f"{tag}: unknown chart type {ch.get('type')!r}")
            if ch.get("y", 0.13) + ch.get("h", 0.64) > 0.82:
                warns.append(f"{tag}: chart reaches into the caption area (y + h > 0.82)")
        for e in s.get("effects", []):
            if e not in EFFECTS:
                errors.append(f"{tag}: unknown effect {e!r}")
        for x in s.get("sfx", []):
            if x.get("name") not in sfx:
                errors.append(f"{tag}: unknown sfx {x.get('name')!r} (have: {', '.join(sorted(sfx))})")

    # every sentence should start roughly on a scene cut
    if words:
        starts = [words[0]["start"]] + [w["start"] for prev, w in zip(words, words[1:]) if re.search(r"[.!?]$", prev["word"])]
        cuts = [s["start"] for s in scenes]
        missed = [t for t in starts if not any(abs(t - c) < 0.6 for c in cuts)]
        if len(missed) > max(2, len(starts) * 0.25):
            warns.append(f"{len(missed)}/{len(starts)} sentences start without a new shot (e.g. at {missed[0]:.2f}s)")

    plan["scenes"] = scenes
    plan_p.write_text(json.dumps(plan, indent=1))
    for f in fixed:
        print("fixed:", f)
    for w in warns:
        print("warn: ", w)
    for e in errors:
        print("ERROR:", e)
    print(f"{len(scenes)} scenes, {plan['duration']}s, {len(words)} words — {'FAILED' if errors else 'OK'}")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
