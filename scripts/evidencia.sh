#!/usr/bin/env bash
# Uso: bash scripts/evidencia.sh <archivo> "<descripción>" [comando npm]  (por defecto: test)
# Ejecuta la suite y guarda la salida real con cabecera de trazabilidad.
out="$1"; desc="$2"; cmd="${3:-test}"
{
  echo "=== Evidencia: $desc ==="
  echo "Fecha:   $(date '+%Y-%m-%d %H:%M:%S %Z')"
  echo "Base:    $(git rev-parse --short HEAD 2>/dev/null) ($(git log -1 --pretty=%s 2>/dev/null))"
  echo "Cambios: $(git status --porcelain -- src tests | tr '\n' ' ')"
  echo "Node.js: $(node -v) | npm: $(npm -v) | Vitest: $(npx vitest --version | cut -d' ' -f1)"
  echo "Comando: npm run $cmd"
  echo "========================================="
  NO_COLOR=1 npm run "$cmd" 2>&1
  rc=$?
  echo
  echo "Código de salida: $rc"
} > "$out" 2>&1
tail -6 "$out" | grep -E "Tests|Código"
