#!/usr/bin/env bash
# Atualiza game-design/referencias-ragnarok-online.md com a Parte 2 (o jogo) + tabelas geradas dos dados.
set -euo pipefail
cd "$(dirname "$0")/.."
node tools/gen-tables.js > /tmp/ecos-tables.md
python3 - <<'PY'
p = '../game-design/referencias-ragnarok-online.md'
s = open(p, encoding='utf-8').read()
marker = '\n---\n\n# Parte 2'
if marker in s: s = s[:s.index(marker)]
s = s.rstrip() + '\n' + open('tools/doc-part2.md', encoding='utf-8').read() + open('/tmp/ecos-tables.md', encoding='utf-8').read() + '\n'
open(p, 'w', encoding='utf-8').write(s)
print('ok', len(s))
PY
