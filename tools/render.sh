#!/usr/bin/env bash
# Render a video folder with Remotion.
#
#   tools/render.sh <slug>            full video.mp4 + thumbnails
#   tools/render.sh <slug> --check    only still frames (one per scene) into videos/<slug>/checks/
#   tools/render.sh <slug> --thumbs   only thumbnails
#   tools/render.sh <slug> --preview  low-res fast video (preview.mp4)
#
# Optional env: REMOTION_BROWSER=/path/to/chrome-headless-shell
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SLUG="${1:?usage: tools/render.sh <slug> [--check|--thumbs|--preview]}"
MODE="${2:-full}"
DIR="$ROOT/videos/$SLUG"
RM="$ROOT/remotion"
[ -f "$DIR/plan.json" ] || { echo "missing $DIR/plan.json"; exit 1; }

BROWSER_FLAG=()
if [ -n "${REMOTION_BROWSER:-}" ]; then BROWSER_FLAG=(--browser-executable="$REMOTION_BROWSER"); fi

python3 "$ROOT/tools/validate_plan.py" "$DIR"

# stage audio where Remotion can serve it, and build the props file
mkdir -p "$RM/public/v/$SLUG"
cp "$DIR/voiceover.mp3" "$RM/public/v/$SLUG/voiceover.mp3"
python3 - "$DIR" "$SLUG" <<'EOF'
import json, sys
from pathlib import Path
d, slug = Path(sys.argv[1]), sys.argv[2]
plan = json.loads((d / "plan.json").read_text())
plan["audio"] = f"v/{slug}/voiceover.mp3"
if (d / "words.json").exists():
    plan["words"] = json.loads((d / "words.json").read_text())
(d / ".props.json").write_text(json.dumps(plan))
EOF

# vertical plans (TikTok / Shorts / Reels) use the 1080x1920 compositions
COMP=Video; STILL=Thumbnail; THUMB_NAME=thumbnail
if python3 -c "import json,sys;sys.exit(0 if json.load(open('$DIR/plan.json')).get('format')=='vertical' else 1)"; then
  COMP=Vertical; STILL=Cover; THUMB_NAME=cover
fi

cd "$RM"
case "$MODE" in
  --check)
    mkdir -p "$DIR/checks"
    python3 - "$DIR" <<'EOF' > "$DIR/checks/frames.txt"
import json, sys
p = json.load(open(sys.argv[1] + "/plan.json"))
for i, s in enumerate(p["scenes"]):
    print(i, int(((s["start"] + s["end"]) / 2 + 0.3) * p.get("fps", 30)))
EOF
    while read -r i f; do
      npx remotion still "$COMP" "$DIR/checks/scene-$(printf %03d "$i").jpg" --frame="$f" --props="$DIR/.props.json" --image-format=jpeg --scale=0.5 "${BROWSER_FLAG[@]}" --log=error
    done < "$DIR/checks/frames.txt"
    echo "check frames -> $DIR/checks/"
    ;;
  --preview)
    npx remotion render "$COMP" "$DIR/preview.mp4" --props="$DIR/.props.json" --scale=0.5 --crf=30 "${BROWSER_FLAG[@]}" --log=error
    echo "preview -> $DIR/preview.mp4"
    ;;
  --thumbs|full)
    if [ "$MODE" = "full" ]; then
      npx remotion render "$COMP" "$DIR/video.mp4" --props="$DIR/.props.json" --codec=h264 --crf=20 "${BROWSER_FLAG[@]}" --log=error
      echo "video -> $DIR/video.mp4"
    fi
    if [ -f "$DIR/thumbnails.json" ]; then
      mkdir -p "$DIR/thumbnails"
      n=$(python3 -c "import json;print(len(json.load(open('$DIR/thumbnails.json'))))")
      for ((i=0; i<n; i++)); do
        python3 -c "import json;print(json.dumps(json.load(open('$DIR/thumbnails.json'))[$i]))" > "$DIR/.thumb.json"
        npx remotion still "$STILL" "$DIR/thumbnails/$THUMB_NAME-$((i+1)).png" --props="$DIR/.thumb.json" "${BROWSER_FLAG[@]}" --log=error
      done
      rm -f "$DIR/.thumb.json"
      echo "thumbnails -> $DIR/thumbnails/"
    fi
    ;;
  *) echo "unknown mode $MODE"; exit 1 ;;
esac
