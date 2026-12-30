import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleSeeded(arr, rand) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function csvCell(val) {
  const s = String(val ?? "");
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const sandbox = { window: {} };
sandbox.globalThis = sandbox.window;
for (const rel of ["data/vocab-a1.js", "data/vocab-a2.js", "data/vocab-b1.js"]) {
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, rel), "utf8"), sandbox, { filename: rel });
}

const rand = mulberry32(672026);
const pickA1 = shuffleSeeded(sandbox.window.VOCAB_A1, rand).slice(0, 34);
const pickA2 = shuffleSeeded(sandbox.window.VOCAB_A2, rand).slice(0, 33);
const pickB1 = shuffleSeeded(sandbox.window.VOCAB_B1, rand).slice(0, 33);
const sample = [...pickA1, ...pickA2, ...pickB1];

const header = ["id", "cefr", "pos", "en", "ipa", "vi", "tr", "example_en", "example_vi", "example_tr"];
const lines = [
  header.join(","),
  ...sample.map(e => [
    e.id,
    e.cefr,
    e.pos,
    e.en,
    e.ipa,
    e.vi,
    e.tr,
    e.example.en,
    e.example.vi,
    e.example.tr
  ].map(csvCell).join(","))
];

const outPath = path.join(ROOT, "review-sample.csv");
fs.writeFileSync(outPath, lines.join("\n") + "\n", "utf8");
console.log(`Exported ${sample.length} stratified random entries (A1:${pickA1.length}, A2:${pickA2.length}, B1:${pickB1.length}) to review-sample.csv`);
