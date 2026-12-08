#!/usr/bin/env python3
"""
Get the exact time of every word in an existing voiceover (e.g. one you
recorded yourself, or exported from the ElevenLabs website).

  python3 tools/transcribe.py videos/<slug>/voiceover.mp3

Writes words.json next to the audio. Uses whisperX if installed (most
accurate), otherwise faster-whisper with word timestamps.
"""
import json
import sys
from pathlib import Path


def with_whisperx(audio):
    import whisperx  # type: ignore

    device = "cpu"
    model = whisperx.load_model("small.en", device, compute_type="int8")
    a = whisperx.load_audio(audio)
    result = model.transcribe(a, batch_size=8)
    align_model, meta = whisperx.load_align_model(language_code="en", device=device)
    result = whisperx.align(result["segments"], align_model, meta, a, device)
    out = []
    for seg in result["segments"]:
        for w in seg.get("words", []):
            if "start" in w:
                out.append({"word": w["word"].strip(), "start": round(w["start"], 3), "end": round(w["end"], 3)})
    return out


def with_faster_whisper(audio):
    from faster_whisper import WhisperModel  # type: ignore

    model = WhisperModel("small.en", device="cpu", compute_type="int8")
    segs, _ = model.transcribe(audio, word_timestamps=True)
    out = []
    for s in segs:
        for w in s.words or []:
            out.append({"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)})
    return out


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    audio = sys.argv[1]
    try:
        words = with_whisperx(audio)
        engine = "whisperX"
    except ImportError:
        try:
            words = with_faster_whisper(audio)
            engine = "faster-whisper"
        except ImportError:
            sys.exit("Install one of: pip install whisperx   |   pip install faster-whisper")
    dest = Path(audio).with_name("words.json")
    dest.write_text(json.dumps(words, indent=0))
    print(f"{engine}: {len(words)} words with times -> {dest}")


if __name__ == "__main__":
    main()
