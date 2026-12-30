// يحوّل episodes/<ep>/worksheet.html إلى out/<ep>/publish/worksheet.pdf بمقاس A4 عبر Chromium (يلزم playwright).
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT } from "./lib/engine.mjs";
import { args, episodeArg, fail, main } from "./lib/util.mjs";

const USAGE = `node scripts/publish-pdf.mjs --episode <ep> [--png <file>] [--browser <path>]
  --png   صورة للفحص بعرض A4`;
/** محلي أولاً، ثم المثبت عالمياً. */
const loadPlaywright = () => {
  const require = createRequire(import.meta.url);
  try { return require("playwright"); } catch { /* نجرب العالمي */ }
  try { return require(path.join(execSync("npm root -g", { encoding: "utf8" }).trim(), "playwright")); } catch { return fail("playwright غير مثبت. شغّل: npm install -g playwright"); }
};

main(async () => {
  const o = args({ episode: { type: "string" }, png: { type: "string" }, browser: { type: "string" } }, USAGE);
  const ep = episodeArg(o.episode, USAGE);
  const src = path.join(ROOT, "episodes", ep, "worksheet.html");
  if (!existsSync(src)) fail(`لا ملف episodes/${ep}/worksheet.html`);
  const outDir = path.join(ROOT, "out", ep, "publish");
  mkdirSync(outDir, { recursive: true });
  const fonts = path.join(ROOT, "node_modules", "@fontsource", "baloo-bhaijaan-2", "files");
  const face = (set, w, range) => `@font-face{font-family:"Baloo Bhaijaan 2";font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(path.join(fonts, `baloo-bhaijaan-2-${set}-${w}-normal.woff2`)).toString("base64")}) format("woff2");unicode-range:${range}}`;
  const css = [600, 800].flatMap((w) => [face("arabic", w, "U+0600-06FF,U+0750-077F,U+200C-200F,U+FB50-FDFF,U+FE70-FEFF"), face("latin", w, "U+0000-00FF,U+2000-200B,U+2010-206F,U+20AC,U+2122")]).join("\n");
  const tmp = path.join(outDir, `.worksheet-${process.pid}.html`);
  writeFileSync(tmp, readFileSync(src, "utf8").replace("/*FONTS*/", css), "utf8");
  const exe = o.browser || process.env.REMOTION_BROWSER;
  const browser = await loadPlaywright().chromium.launch(exe ? { executablePath: exe } : {});
  try {
    const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
    await page.goto(pathToFileURL(tmp).href);
    const info = await page.evaluate(async () => {
      await document.fonts.ready;
      const sheet = document.querySelector(".sheet");
      const over = [...sheet.querySelectorAll("*")].filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && getComputedStyle(e).display !== "inline").map((e) => e.className || e.tagName);
      return { font: document.fonts.check('800 20px "Baloo Bhaijaan 2"', "تجربة"), used: sheet.scrollHeight, room: sheet.clientHeight, over };
    });
    if (!info.font) throw new Error("الخط العربي لم يُحمّل");
    if (info.used > info.room + 1 || info.over.length) throw new Error(`المحتوى أكبر من الصفحة: ${info.used} من ${info.room}. ${info.over.join(" ")}`);
    if (o.png) await page.screenshot({ path: path.resolve(o.png) });
    const pdf = path.join(outDir, "worksheet.pdf");
    await page.pdf({ path: pdf, format: "A4", printBackground: true, preferCSSPageSize: true });
    const pages = (readFileSync(pdf, "latin1").match(/\/Type\s*\/Page\b(?!s)/g) ?? []).length;
    if (pages !== 1) throw new Error(`عدد صفحات PDF ${pages}، والمطلوب 1`);
    console.log(`${path.relative(ROOT, pdf)}: صفحة واحدة، والخط مضمّن، والمحتوى ${info.used} من ${info.room} بكسل`);
  } finally {
    await browser.close();
    rmSync(tmp, { force: true });
  }
});
