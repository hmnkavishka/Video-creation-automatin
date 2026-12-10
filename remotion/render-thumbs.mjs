// Fast thumbnails: bundles once, renders thumbnails.json into videos/<slug>/thumbnails/.
// cd remotion && REMOTION_BROWSER=/path/to/chrome-headless-shell node render-thumbs.mjs ../videos/<slug>
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import fs from "fs"; import path from "path";
const dir = path.resolve(process.argv[2]);
const specs = JSON.parse(fs.readFileSync(path.join(dir, "thumbnails.json")));
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const browser = await openBrowser("chrome", { browserExecutable: process.env.REMOTION_BROWSER });
fs.mkdirSync(path.join(dir, "thumbnails"), { recursive: true });
for (let i = 0; i < specs.length; i++) {
  const comp = await selectComposition({ serveUrl, id: "Thumbnail", inputProps: specs[i], puppeteerInstance: browser });
  await renderStill({ composition: comp, serveUrl, inputProps: specs[i], output: path.join(dir, "thumbnails", `thumbnail-${i + 1}.png`), puppeteerInstance: browser });
}
await browser.close({ silent: true }); console.log("thumbs done");
