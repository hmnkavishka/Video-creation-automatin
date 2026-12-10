// Fast check stills: bundles once, renders one still per scene into videos/<slug>/checks/.
// cd remotion && REMOTION_BROWSER=/path/to/chrome-headless-shell node check-stills.mjs ../videos/<slug> [3,7,12]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import fs from "fs";
import path from "path";
const [dir, only] = [process.argv[2], process.argv[3]];
const root = path.resolve(dir, "../../remotion");
const plan = JSON.parse(fs.readFileSync(path.join(dir, "plan.json")));
const slug = path.basename(path.resolve(dir));
plan.audio = `v/${slug}/voiceover.mp3`;
plan.words = JSON.parse(fs.readFileSync(path.join(dir, "words.json")));
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts"), publicDir: path.join(root, "public") });
const browser = await openBrowser("chrome", { browserExecutable: process.env.REMOTION_BROWSER, chromiumOptions: { gl: "swangle" } });
const comp = await selectComposition({ serveUrl, id: "Video", inputProps: plan, puppeteerInstance: browser });
fs.mkdirSync(path.join(dir, "checks"), { recursive: true });
const idx = only ? only.split(",").map(Number) : plan.scenes.map((_, i) => i);
for (const i of idx) {
  const s = plan.scenes[i];
  const frame = Math.min(comp.durationInFrames - 1, Math.round(Math.min(s.end - 0.15, (s.start + s.end) / 2 + 0.8) * 30));
  await renderStill({ composition: comp, serveUrl, inputProps: plan, frame, scale: 0.5, imageFormat: "jpeg",
    output: path.join(dir, "checks", `scene-${String(i).padStart(3, "0")}.jpg`), puppeteerInstance: browser });
  process.stdout.write(i + " ");
}
await browser.close({ silent: true });
console.log("done");
