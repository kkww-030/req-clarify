#!/usr/bin/env bash
# 把 req-clarify 拷到用户级 skills 目录，使其在所有项目中可用。
# 数据目录独立于 skill 目录，重装不会丢统计。
set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/req-clarify"
SKILLS="$HOME/.qoder-cn/skills"
DST="$SKILLS/req-clarify"
DATA="$SKILLS/data"

[ -f "$SRC/SKILL.md" ] || { echo "abort: 源目录缺 SKILL.md -> $SRC"; exit 1; }

# 只比对不安装，用于确认有没有忘记重装
if [ "${1:-}" = "--check" ]; then
  if [ -d "$DST" ] && diff -rq "$SRC" "$DST" >/dev/null 2>&1; then
    echo "in sync: 运行副本与仓库一致 -> $DST"
    exit 0
  fi
  echo "DRIFT: 运行副本落后或与仓库不一致，执行 bash install.sh"
  exit 1
fi

# 安全：只有确认目标确实是本 skill（含 SKILL.md）才替换，否则不动别人的目录
if [ -e "$DST" ] && [ ! -f "$DST/SKILL.md" ]; then
  echo "abort: $DST 已存在但不像 req-clarify（缺 SKILL.md），请手动确认后再装"
  exit 1
fi

mkdir -p "$SKILLS" "$DATA"
[ -e "$DST" ] && rm -rf "$DST"
cp -r "$SRC" "$DST"

echo "installed -> $DST"
if [ -f "$DATA/stats.jsonl" ]; then
  echo "stats kept -> $DATA/stats.jsonl ($(wc -l < "$DATA/stats.jsonl") 条)"
else
  echo "stats -> $DATA/stats.jsonl (空，首次使用后生成)"
fi
echo "next: 重启会话或 /skills reload，然后 /req-clarify 调用"
