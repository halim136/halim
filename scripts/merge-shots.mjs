// يجمع أجزاء اللقطات وملف الكتابة على الشاشة في shots.json واحد. الكتابة منفصلة كي تُضبط لحظاتها بعد توفر الصوت.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { loadEngine, ROOT } from "./lib/engine.mjs";
import { args, episodeArg, main, readJson } from "./lib/util.mjs";

const USAGE = "node scripts/merge-shots.mjs --episode <ep> [--parts shots-a.json,shots-b.json] [--titles titles.json] [--out shots.json]";

main(async () => {
  const o = args({ episode: { type: "string" }, parts: { type: "string" }, titles: { type: "string" }, out: { type: "string" } }, USAGE);
  const dir = path.join(ROOT, "episodes", episodeArg(o.episode, USAGE));
  const E = await loadEngine();
  const shots = (o.parts ?? "shots-a.json,shots-b.json").split(",").flatMap((f) => readJson(path.resolve(dir, f)));
  // { "<معرّف اللقطة>": { "titles": [...], "captionBreaks": {...} } }
  for (const [id, extra] of Object.entries(readJson(path.resolve(dir, o.titles ?? "titles.json")))) {
    const s = shots.find((x) => x.id === id);
    if (!s) throw new Error(`titles.json: لا لقطة باسم ${id}`);
    Object.assign(s, extra);
  }
  E.parseWith(E.shotsSchema, shots, "shots");
  const out = path.resolve(dir, o.out ?? "shots.json");
  writeFileSync(out, `${JSON.stringify(shots, null, 2)}\n`);
  console.log(`${path.relative(ROOT, out)}: ${shots.length} لقطة`);
});
