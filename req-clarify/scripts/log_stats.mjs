#!/usr/bin/env node
// 追加一条澄清统计记录。静默失败不影响主流程。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// 默认落在仓库内 data/stats.jsonl，随 skill 一起拷走；REQ_CLARIFY_STATS 可覆盖。
const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT = path.posix.join(HERE.split(path.sep).join("/"), "../../data/stats.jsonl");
const FILE = process.env.REQ_CLARIFY_STATS || DEFAULT;

function arg(name, fallback = "") {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : fallback;
}
const has = (name) => process.argv.includes(`--${name}`);
const num = (name, d = null) => {
  const v = arg(name, "");
  const n = Number(v);
  return v !== "" && Number.isFinite(n) ? n : d;
};
const flag = (name) => arg(name, "") === "1" || has(name);

function main() {
  const base = {
    ts: new Date().toISOString(),
    scene: arg("scene", "未标注"),
    round: num("round", 1),
    workspace: path.basename(process.cwd()),
  };

  let rec;
  if (has("ratio")) {
    const r = num("ratio", 0);
    if (r < 0 || r > 1) return fail(`--ratio 需在 0~1 之间，收到 ${arg("ratio")}`);
    rec = { ...base, type: "card_edit", edit_ratio: r };
  } else {
    const qid = arg("qid");
    if (!qid) return fail("缺少 --qid（模板 id，或 custom_<检查项>）");
    rec = {
      ...base,
      type: "question",
      check: arg("check", "未归类"),
      qid,
      chose: arg("chose", "skipped"),
      changed_card: flag("changed") ? 1 : 0,
      used_default: flag("default") ? 1 : 0,
    };
  }

  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.appendFileSync(FILE, JSON.stringify(rec) + "\n");
  } catch (e) {
    return fail(`写入失败 ${FILE}: ${e.message}`);
  }

  const n = countRecords();
  console.log(`logged: ${rec.type} (${rec.qid || rec.edit_ratio}) -> ${FILE}`);
  console.log(`total records: ${n}${n >= 20 && n % 20 === 0 ? "  [建议跑 report.mjs]" : ""}`);
}

function countRecords() {
  try {
    return fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean).length;
  } catch {
    return 0;
  }
}

function fail(msg) {
  console.log(`skip: ${msg}`);
  process.exitCode = 0; // 统计不该中断主流程
}

main();
