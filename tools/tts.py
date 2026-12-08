#!/usr/bin/env python3
"""
Turn script.md into voiceover.mp3 + words.json (exact time of every word).

Providers
  elevenlabs  (default when ELEVENLABS_API_KEY is set) - uses the
              /with-timestamps endpoint, so no separate transcription is needed.
  voxcpm      FREE, unlimited, offline: OpenBMB VoxCPM2 (the open-source engine
              behind "Creative Audio AI"/Freeelevenlabs). pip install voxcpm.
              Best with an NVIDIA GPU; works on CPU/Apple (slow). Keeps one
              consistent channel voice in voices/narrator.wav (or --clone yours).
  espeak      offline fallback (robotic, for testing the pipeline only).

Usage
  python3 tools/tts.py videos/<slug>/script.md                 # auto provider
  python3 tools/tts.py videos/<slug>/script.md --voice <id>
  python3 tools/tts.py --list-voices                            # ElevenLabs voices
  python3 tools/tts.py videos/<slug>/script.md --estimate       # credits / length only
  python3 tools/tts.py videos/<slug>/script.md --provider voxcpm
  python3 tools/tts.py videos/<slug>/script.md --provider voxcpm --clone my_voice.wav

Env
  ELEVENLABS_API_KEY   your key
  ELEVEN_VOICE_ID      default voice (or set "voice_id" in channel.json)
  ELEVEN_MODEL         default "eleven_multilingual_v2"
"""
import argparse
import base64
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
API = "https://api.elevenlabs.io/v1"


def load_channel():
    p = ROOT / "channel.json"
    return json.loads(p.read_text()) if p.exists() else {}


def clean_script(md: str) -> str:
    lines = []
    for line in md.splitlines():
        s = line.strip()
        if not s or s.startswith("#") or s.startswith("<!--") or s.startswith("---"):
            if lines and lines[-1] != "":
                lines.append("")
            continue
        s = re.sub(r"[*_`>]", "", s)
        s = re.sub(r"\[(.*?)\]\(.*?\)", r"\1", s)
        lines.append(s)
    text = "\n".join(lines).strip()
    return re.sub(r"\n{3,}", "\n\n", text)


def sentences(text: str):
    parts = re.split(r"(?<=[.!?…])\s+|\n+", text)
    return [p.strip() for p in parts if p.strip()]


def ffprobe_duration(path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    return float(out)


# ---------------------------------------------------------------- ElevenLabs
def el_request(path, key, body=None):
    req = urllib.request.Request(
        API + path,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "application/json"},
        method="POST" if body is not None else "GET",
    )
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.loads(r.read())


BUILTIN_VOICES = [
    ("JBFqnCBsd6RMkjVDRZzb", "George", "warm British storyteller, male"),
    ("nPczCjzI2devNBz1zQrb", "Brian", "deep, smooth narrator, male (American)"),
    ("pNInz6obpgDQGcFmaJgB", "Adam", "deep, confident, male (American)"),
    ("onwK4e9ZLuTAKqWW03F9", "Daniel", "calm British broadcaster, male"),
    ("Xb7hH8MSUJpSbSDYk0k2", "Alice", "clear, engaging, female (British)"),
]


def list_voices(key):
    try:
        data = el_request("/voices", key)
    except Exception as e:  # restricted keys may lack voices_read
        print(f"(can't list account voices: {e}) — built-in voices that work on the free plan:")
        for vid, name, desc in BUILTIN_VOICES:
            print(f"{vid}  {name:<22} {desc}")
        return
    for v in data.get("voices", []):
        labels = v.get("labels") or {}
        desc = ", ".join(f"{k}:{val}" for k, val in labels.items())
        print(f"{v['voice_id']}  {v['name']:<22} {desc}")


def chunk_text(text, limit=3500):
    paras = [p for p in text.split("\n\n") if p.strip()]
    chunks, cur = [], ""
    for p in paras:
        if len(cur) + len(p) + 2 > limit and cur:
            chunks.append(cur)
            cur = p
        else:
            cur = (cur + "\n\n" + p) if cur else p
    if cur:
        chunks.append(cur)
    # split any paragraph that is itself too long
    out = []
    for c in chunks:
        while len(c) > limit:
            cut = c.rfind(". ", 0, limit) + 1 or limit
            out.append(c[:cut].strip())
            c = c[cut:].strip()
        out.append(c)
    return out


def chars_to_words(chars, starts, ends, offset):
    words, cur, ws, we = [], "", None, None
    for ch, s, e in zip(chars, starts, ends):
        if ch.isspace():
            if cur:
                words.append({"word": cur, "start": round(ws + offset, 3), "end": round(we + offset, 3)})
            cur, ws = "", None
            continue
        if ws is None:
            ws = s
        cur += ch
        we = e
    if cur:
        words.append({"word": cur, "start": round(ws + offset, 3), "end": round(we + offset, 3)})
    return words


def tts_elevenlabs(text, out_dir: Path, key, voice, model):
    chunks = chunk_text(text)
    tmp = Path(tempfile.mkdtemp())
    files, words, offset = [], [], 0.0
    for i, c in enumerate(chunks):
        body = {"text": c, "model_id": model}
        if i > 0:
            body["previous_text"] = chunks[i - 1][-500:]
        if i < len(chunks) - 1:
            body["next_text"] = chunks[i + 1][:500]
        print(f"  ElevenLabs chunk {i + 1}/{len(chunks)} ({len(c)} chars)…", flush=True)
        data = el_request(f"/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128", key, body)
        f = tmp / f"c{i:03d}.mp3"
        f.write_bytes(base64.b64decode(data["audio_base64"]))
        al = data.get("alignment") or data.get("normalized_alignment")
        words += chars_to_words(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"], offset)
        offset += ffprobe_duration(f)
        files.append(f)
    concat(files, out_dir / "voiceover.mp3", tmp)
    return words


# ---------------------------------------------------------------- per-sentence engines
def per_sentence(text, out_dir: Path, synth):
    """synth(sentence, wav_path) writes a 16-bit wav. Sentence boundaries are
    exact; word times inside a sentence are proportional (refined by whisper
    afterwards when available)."""
    tmp = Path(tempfile.mkdtemp())
    words, t = [], 0.0
    master = tmp / "all.wav"
    out = None
    gap = 0.28
    sents = sentences(text)
    for i, s in enumerate(sents):
        f = tmp / f"s{i:04d}.wav"
        print(f"  sentence {i + 1}/{len(sents)}", end="\r", flush=True)
        synth(s, f)
        with wave.open(str(f)) as w:
            params = w.getparams()
            frames = w.readframes(w.getnframes())
            dur = w.getnframes() / w.getframerate()
        if out is None:
            out = wave.open(str(master), "wb")
            out.setparams(params)
        out.writeframes(frames)
        silence = b"\x00" * int(params.framerate * gap) * params.sampwidth * params.nchannels
        out.writeframes(silence)
        toks = s.split()
        speak = max(0.1, dur - 0.1)
        total = sum(len(x) + 1 for x in toks)
        cur = t + 0.05
        for tok in toks:
            d = speak * (len(tok) + 1) / total
            words.append({"word": tok, "start": round(cur, 3), "end": round(cur + d * 0.92, 3)})
            cur += d
        t += dur + gap
    out.close()
    print()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(master), "-ar", "44100", "-b:a", "128k", str(out_dir / "voiceover.mp3")], check=True)
    return words


def tts_espeak(text, out_dir: Path):
    exe = shutil.which("espeak-ng") or shutil.which("espeak")
    if not exe:
        sys.exit("No voice engine: set ELEVENLABS_API_KEY, or pip install voxcpm (free), or install espeak-ng.")
    return per_sentence(text, out_dir, lambda s, f: subprocess.run([exe, "-v", "en-us", "-s", "165", "-w", str(f), s], check=True))


NARRATOR_SEED = "Hello. I tell stories about the strange, beautiful what-ifs of everyday life. Let's begin."


def tts_voxcpm(text, out_dir: Path, clone=None, model_id="openbmb/VoxCPM2"):
    try:
        import numpy as np  # noqa
        import soundfile as sf
        from voxcpm import VoxCPM
    except ImportError:
        sys.exit("VoxCPM not installed: pip install voxcpm soundfile   (first run downloads the model, ~5 GB)")
    print(f"  Loading {model_id} (first run downloads it)…", flush=True)
    model = VoxCPM.from_pretrained(model_id, load_denoiser=False)
    sr = model.tts_model.sample_rate

    ref = Path(clone) if clone else ROOT / "voices" / "narrator.wav"
    if not ref.exists():
        # first run: create ONE narrator clip and reuse it forever -> consistent channel voice
        ref.parent.mkdir(parents=True, exist_ok=True)
        print(f"  Creating channel narrator voice -> {ref} (delete it to get a new voice)")
        sf.write(str(ref), model.generate(text=NARRATOR_SEED, cfg_value=2.0, inference_timesteps=10), sr, subtype="PCM_16")

    def synth(sentence, f):
        wav = model.generate(text=sentence, reference_wav_path=str(ref), cfg_value=2.0, inference_timesteps=10, normalize=True)
        sf.write(str(f), wav, sr, subtype="PCM_16")

    return per_sentence(text, out_dir, synth)


def refine_with_whisper(out_dir: Path, words):
    """Replace proportional word times with real ones when a whisper engine is installed."""
    try:
        sys.path.insert(0, str(ROOT / "tools"))
        import transcribe  # type: ignore
        audio = str(out_dir / "voiceover.mp3")
        try:
            real = transcribe.with_whisperx(audio)
        except ImportError:
            real = transcribe.with_faster_whisper(audio)
        if real and abs(len(real) - len(words)) <= max(3, len(words) * 0.1):
            print(f"  Word times refined with whisper ({len(real)} words)")
            return real
    except Exception as e:  # noqa: BLE001
        print(f"  (whisper refinement skipped: {type(e).__name__})")
    return words


def concat(files, dest: Path, tmp: Path):
    lst = tmp / "list.txt"
    lst.write_text("".join(f"file '{f}'\n" for f in files))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-ar", "44100", "-b:a", "128k", str(dest)], check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script", nargs="?")
    ap.add_argument("--out", help="output folder (default: script's folder)")
    ap.add_argument("--provider", choices=["auto", "elevenlabs", "voxcpm", "espeak"], default="auto")
    ap.add_argument("--clone", help="voxcpm: 5-20s wav of a voice you have the rights to (e.g. your own)")
    ap.add_argument("--voice")
    ap.add_argument("--model")
    ap.add_argument("--list-voices", action="store_true")
    ap.add_argument("--estimate", action="store_true")
    a = ap.parse_args()

    ch = load_channel()
    key = os.environ.get("ELEVENLABS_API_KEY")
    # In a Claude cloud session the key is injected by the network proxy as a
    # saved secret, so no env var exists: a placeholder is enough.
    if not key and ch.get("tts_provider") == "elevenlabs":
        key = "proxy-injected"
    if a.list_voices:
        if not key:
            sys.exit("Set ELEVENLABS_API_KEY first.")
        return list_voices(key)
    if not a.script:
        ap.error("script path required")

    text = clean_script(Path(a.script).read_text())
    n_words = len(text.split())
    wpm = ch.get("wpm", 150)
    print(f"Script: {n_words} words, {len(text)} characters (~{len(text)} ElevenLabs credits), ~{n_words / wpm:.1f} min at {wpm} wpm")
    if a.estimate:
        return

    out_dir = Path(a.out) if a.out else Path(a.script).parent
    out_dir.mkdir(parents=True, exist_ok=True)
    provider = a.provider if a.provider != "auto" else ch.get("tts_provider", "auto")
    if provider == "auto":
        if key:
            provider = "elevenlabs"
        else:
            try:
                import voxcpm  # noqa: F401
                provider = "voxcpm"
            except ImportError:
                provider = "espeak"

    if provider == "elevenlabs":
        if not key:
            sys.exit("ELEVENLABS_API_KEY is not set.")
        voice = a.voice or os.environ.get("ELEVEN_VOICE_ID") or ch.get("voice_id")
        if not voice:
            sys.exit("No voice chosen. Run --list-voices and pass --voice <id> (or set voice_id in channel.json).")
        model = a.model or os.environ.get("ELEVEN_MODEL") or ch.get("eleven_model", "eleven_multilingual_v2")
        words = tts_elevenlabs(text, out_dir, key, voice, model)
    elif provider == "voxcpm":
        words = tts_voxcpm(text, out_dir, a.clone or ch.get("voxcpm_voice") or None, ch.get("voxcpm_model", "openbmb/VoxCPM2"))
        words = refine_with_whisper(out_dir, words)
    else:
        print("  Using offline espeak-ng voice (placeholder quality — use ElevenLabs for real uploads).")
        words = tts_espeak(text, out_dir)

    (out_dir / "words.json").write_text(json.dumps(words, indent=0))
    dur = ffprobe_duration(out_dir / "voiceover.mp3")
    print(f"Saved {out_dir / 'voiceover.mp3'} ({dur:.1f}s) and words.json ({len(words)} words)")


if __name__ == "__main__":
    main()
