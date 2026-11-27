#!/usr/bin/env node
// 把 stats.jsonl 聚合成提问采纳率表 + 改进建议。无训练版 bandit 的"训练"环节。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FILE =
  process.env.REQ_CLARIFY_STATS ||
  path.posix.join(HERE.split(path.sep).join("/"), "../../data/stats.jsonl");
const LOW = 0.3;

function main() {
  let lines;
  try {
    lines = fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean);
  } catch {
    console.log(`no data: ${FILE} 还不存在，先跑几次 req-clarify`);
    return;
  }

  const recs = [];
  for (const l of lines) {
    try {
      recs.push(JSON.parse(l));
    } catch {
      /* 跳过坏行 */
    }
  }

  const q = recs.filter((r) => r.type === "question");
  const edits = recs.filter((r) => r.type === "card_edit");

  const groups = new Map();
  for (const r of q) {
    const k = r.qid || "unknown";
    if (!groups.has(k)) groups.set(k, { qid: k, check: r.check, n: 0, changed: 0, skipped: 0, scenes: new Set() });
    const g = groups.get(k);
    g.n++;
    g.changed += Number(r.changed_card) || 0;
    if (r.chose === "skipped") g.skipped++;
    g.scenes.add(r.scene);
  }

  const rows = [...groups.values()].sort((a, b) => a.changed / a.n - b.changed / b.n);

  console.log("# req-clarify 提问统计\n");
  console.log(`记录 ${q.length} 问 / ${edits.length} 次定稿，覆盖 ${groups.size} 个问题模板\n`);
  console.log("| id | 检查项 | 提问数 | 改变需求卡 | 采纳率 | 跳过 | 场景 |");
  console.log("|---|---|---:|---:|---:|---:|---|");
  for (const g of rows) {
    const rate = ((g.changed / g.n) * 100).toFixed(0) + "%";
    console.log(
      `| ${g.qid} | ${g.check} | ${g.n} | ${g.changed} | ${rate} | ${g.skipped} | ${[...g.scenes].join(",")} |`,
    );
  }

  if (edits.length) {
    const avg = edits.reduce((s, r) => s + (Number(r.edit_ratio) || 0), 0) / edits.length;
    console.log(
      `\n**平均 edit_ratio：${(avg * 100).toFixed(0)}%** —— 需求卡从草稿到定稿被你改动的比例。` +
        (avg < 0.08
          ? " 极低，说明澄清基本没带来新信息，考虑减少提问数。"
          : avg > 0.45
            ? " 偏高，说明出卡太早，应在出卡前多问一轮。"
            : " 处于合理区间。"),
    );
  }

  const weak = rows.filter((g) => g.n >= 3 && g.changed / g.n < LOW);
  const strong = rows.filter((g) => g.n >= 3 && g.changed / g.n >= 0.7);

  console.log("\n## 建议\n");
  if (q.length < 20) {
    console.log(`- 样本仅 ${q.length} 条（<20），下面结论别当准，继续攒数据。`);
  }
  if (!weak.length && !strong.length) {
    console.log("- 暂无样本量足够的模板，不做增删建议。");
  }
  for (const g of weak) {
    console.log(
      `- **改写或删除 \`${g.qid}\`**（${g.check}）：问了 ${g.n} 次只改变 ${g.changed} 次，` +
        `等于白问。先看 \`question-bank.md\` 里它的"默认假设"是不是已经猜对了——是的话这问题不该问。`,
    );
  }
  for (const g of strong) {
    console.log(`- \`${g.qid}\`（${g.check}）采纳率 ${(g.changed / g.n * 100).toFixed(0)}%，保留，优先级可提前。`);
  }
  console.log(
    "\n改法优先级：1) 换问法（选项不够互斥/太抽象）2) 挪默认值（默认已猜对，直接省掉）3) 删掉。",
  );
}

main();
