#!/usr/bin/env bash
# One-time install. Safe to re-run.
set -uo pipefail
cd "$(dirname "$0")"
ok() { printf "  \033[32m✓\033[0m %s\n" "$1"; }
no() { printf "  \033[33m!\033[0m %s\n" "$1"; }

echo "1/5 ffmpeg"
command -v ffmpeg >/dev/null && ok "ffmpeg found" || no "install ffmpeg (mac: brew install ffmpeg · win: winget install ffmpeg · linux: apt install ffmpeg)"

echo "2/5 Remotion"
(cd remotion && npm install --no-audit --no-fund >/dev/null 2>&1) && ok "remotion installed" || no "npm install failed in remotion/"

echo "3/5 Remotion agent skills (official best-practices for Claude Code)"
(npx -y skills add remotion-dev/skills >/dev/null 2>&1) && ok "remotion skills added" || no "skipped (optional): npx skills add remotion-dev/skills"

echo "4/5 Word timing (only needed for your own recordings — ElevenLabs gives timestamps)"
if python3 -c "import faster_whisper" 2>/dev/null || python3 -c "import whisperx" 2>/dev/null; then ok "whisper available"
else python3 -m pip install -q faster-whisper >/dev/null 2>&1 && ok "faster-whisper installed" || no "optional: pip install faster-whisper (or whisperx with Python 3.12)"; fi
command -v espeak-ng >/dev/null && ok "espeak-ng (offline test voice) found" || no "optional offline test voice: install espeak-ng"

echo "   Free voice engine (VoxCPM, offline, unlimited) — optional, ~5 GB model on first use"
python3 -c "import voxcpm" 2>/dev/null && ok "voxcpm installed" || no "optional: pip install voxcpm soundfile   (needs PyTorch; NVIDIA GPU recommended)"

echo "5/5 Sound effects"
./tools/make_sfx.sh >/dev/null && ok "sfx library in remotion/public/sfx"

[ -n "${ELEVENLABS_API_KEY:-}" ] && ok "ELEVENLABS_API_KEY set" || no "set ELEVENLABS_API_KEY for real voiceovers (export it in your shell profile or .env)"
echo "Done. In Claude Code: /channel-setup  then  /youtube-video <title>"
