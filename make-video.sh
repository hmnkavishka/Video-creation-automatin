#!/usr/bin/env bash
# Fully automatic: give a title, get videos/<slug>/ with video.mp4, thumbnails and youtube.md.
#
#   ./make-video.sh "What If Everyone Forgot You Overnight?"
#   ./make-video.sh "What If The Moon Disappeared?" --minutes 5
#   ./make-video.sh -f titles.txt            # one title per line, makes them one after another
#
# Runs Claude Code headless with the youtube-video skill in --auto mode (no questions asked).
set -euo pipefail
cd "$(dirname "$0")"
[ -f .env ] && set -a && . ./.env && set +a

run_one() {
  local title="$1"; shift
  local log="videos/_logs/$(date +%Y%m%d-%H%M%S).log"
  mkdir -p videos/_logs
  echo "▶ $title   (log: $log)"
  claude -p "/youtube-video $title --auto $*" \
    --allowedTools "Read" "Write" "Edit" "Glob" "Grep" "WebSearch" "WebFetch" \
      "Bash(python3 tools/*)" "Bash(tools/*)" "Bash(./tools/*)" "Bash(mkdir *)" "Bash(ls *)" \
      "Bash(ffprobe *)" "Bash(ffmpeg *)" "Bash(cat *)" "Bash(npx remotion *)" "Bash(cd remotion*)" \
      "mcp__vidiq__*" "mcp__elevenlabs__*" \
    2>&1 | tee "$log"
}

if [ "${1:-}" = "-f" ]; then
  while IFS= read -r t; do [ -n "$t" ] && run_one "$t"; done < "${2:?titles file}"
else
  run_one "${1:?usage: ./make-video.sh \"<title>\" [--minutes N]}" "${@:2}"
fi
