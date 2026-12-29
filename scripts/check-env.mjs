// فحص أدوات الاستوديو على Windows وmacOS وLinux. التشغيل: node scripts/check-env.mjs
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

// قراءة .env دون مكتبات خارجية، ودون طباعة أي قيمة سرية
if (existsSync(".env")) {
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.+?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: "utf8" });
  return r.error || r.status !== 0 ? null : `${r.stdout}${r.stderr}`.trim();
};
const firstLine = (s) => s?.split(/\r?\n/)[0] ?? null;

const nodeMajor = Number(process.versions.node.split(".")[0]);
const encoders = run("ffmpeg", ["-hide_banner", "-encoders"]) ?? "";
const filters = run("ffmpeg", ["-hide_banner", "-filters"]) ?? "";

const checks = [
  ["Node.js 20+", nodeMajor >= 20 && `v${process.versions.node}`, "winget install OpenJS.NodeJS.LTS"],
  ["git", firstLine(run("git", ["--version"])), "winget install Git.Git"],
  ["ffmpeg", firstLine(run("ffmpeg", ["-version"])), "winget install Gyan.FFmpeg"],
  ["ffprobe", firstLine(run("ffprobe", ["-version"])), "winget install Gyan.FFmpeg"],
  ["ffmpeg: libx264", encoders.includes("libx264") && "OK", "winget install Gyan.FFmpeg"],
  ["ffmpeg: loudnorm", filters.includes("loudnorm") && "OK", "winget install Gyan.FFmpeg"],
  [
    "Rhubarb Lip Sync",
    firstLine(run(process.env.RHUBARB_PATH || "rhubarb", ["--version"])),
    "https://github.com/DanielSWolf/rhubarb-lip-sync/releases ثم ضع مسار rhubarb.exe في RHUBARB_PATH داخل .env",
  ],
];

let missing = 0;
for (const [name, ok, fix] of checks) {
  if (!ok) missing++;
  console.log(ok ? `[OK]      ${name}: ${ok}` : `[MISSING] ${name}\n          -> ${fix}`);
}
console.log(missing ? `\n${missing} missing` : "\nAll tools ready");
process.exitCode = missing ? 1 : 0;
