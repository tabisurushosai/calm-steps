#!/bin/bash
cd "$HOME/Documents/calm-steps" || exit 1
MAX=40; i=0
echo "===== calm-steps Codex自走 開始 $(date) ====="
while :; do
  i=$((i+1))
  if [ "$i" -gt "$MAX" ]; then echo "反復上限($MAX)到達。停止。"; break; fi
  REMAIN=$(grep -cE '^[[:space:]]*-[[:space:]]*\[ \]' TODO.md 2>/dev/null | head -1); REMAIN=$(printf '%s' "${REMAIN:-0}" | tr -dc '0-9'); REMAIN=${REMAIN:-0}
  if [ "$REMAIN" -eq 0 ]; then echo "✅ 全タスク完了。自動停止。"; break; fi
  echo "[$i] 残 $REMAIN 件 → Codex実行 $(date +%H:%M:%S)"
  gtimeout 900 codex exec --sandbox workspace-write "$(cat AGENTS.md)" 2>&1 | tail -20 || echo "(このイテレーションでタイムアウト/エラー、次へ)"
  # コミットはループ側(フル権限)で実行。Codexにはさせない。
  git add -A && git commit -q -m "auto: calm-steps iter $i ($(date +%H:%M:%S))" || true
done
echo "===== 終了 $(date) ====="
