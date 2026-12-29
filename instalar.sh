#!/usr/bin/env bash
# Instala a skill criar-site e os dois agentes em ~/.claude (Mac e Linux).
set -euo pipefail
origem="$(cd "$(dirname "$0")" && pwd)"
skill="$HOME/.claude/skills/criar-site"
notas="$skill/referencias/aprendizados.md"
mkdir -p "$skill" "$HOME/.claude/agents"
# Em uma atualizacao, as anotacoes da pessoa sao mantidas.
guardadas=""
if [ -f "$notas" ]; then guardadas="$(mktemp)"; cp "$notas" "$guardadas"; fi
cp -R "$origem/skills/criar-site/." "$skill/"
cp "$origem"/agents/*.md "$HOME/.claude/agents/"
if [ -n "$guardadas" ]; then cp "$guardadas" "$notas"; rm -f "$guardadas"; fi
echo "Skill criar-site instalada em $skill"
echo "Abra uma conversa nova no Claude Code e digite /criar-site"
