#!/usr/bin/env bash
# Runnable audit of the team's size caps and knowledge sources. Usage: bash audit.sh [repo-root]
cd "${1:-.}" || exit 2; fail=0
over() { echo "OVER  $1 ($2 > $3)"; fail=1; }
for f in .claude/agents/*.md; do n=$(wc -l <"$f"); [ "$n" -le 40 ] || over "$f" "$n" 40; done
for f in .claude/skills/*/SKILL.md; do n=$(wc -l <"$f"); [ "$n" -le 20 ] || over "$f" "$n" 20; done
n=$(wc -l <CLAUDE.md); [ "$n" -le 60 ] || over CLAUDE.md "$n" 60
for a in .claude/agents/*.md; do
  name=$(basename "$a" .md); k=knowledge/$name
  [ -d "$k/docs" ] && [ -d "$k/examples" ] || { echo "MISSING $k/{docs,examples}"; fail=1; continue; }
  grep -q "knowledge/$name/" "$a" || { echo "NO 'Before you answer' pointer in $a"; fail=1; }
  n=$(find "$k" -type f -exec cat {} + | wc -l); [ "$n" -le 300 ] || over "$k (all lines)" "$n" 300
  b=$(find "$k" -type f -exec cat {} + | wc -c); [ "$b" -le 16000 ] || over "$k (bytes, ~4k tokens)" "$b" 16000
  for d in "$k"/docs/*.md; do grep -qE '^Sources?:.*(https?://|No public link)' "$d" || { echo "NO SOURCE $d"; fail=1; }; done
  for s in $(sed -n '/^skills:/,/^[a-z]*:/p' "$a" | grep -oE '^\s+- [a-z0-9-]+' | awk '{print $2}'); do
    [ -f ".claude/skills/$s/SKILL.md" ] || { echo "UNKNOWN SKILL $s in $a"; fail=1; }; done
done
[ $fail -eq 0 ] && echo "PASS all caps, folders, sources and skill names OK"; exit $fail
