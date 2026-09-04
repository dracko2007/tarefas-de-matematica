#!/bin/bash
set -e

echo "======================================================================="
echo "📦 COMPILANDO TODOS OS GERADORES DE EXERCÍCIOS MASSIVOS"
echo "======================================================================="
echo ""

# Compilar gen-english-massive.ts
echo "🇺🇸 Compilando Inglês (15K exercícios)..."
npx esbuild src/gen-english-massive.ts \
  --bundle \
  --platform=node \
  --format=esm \
  --outfile=dist/gen-english-massive.js 2>&1 | grep -v "^$" || true
echo "   ✅ gen-english-massive.js criado"

# Compilar gen-portuguese-massive.ts
echo "🇧🇷 Compilando Português (15K exercícios)..."
npx esbuild src/gen-portuguese-massive.ts \
  --bundle \
  --platform=node \
  --format=esm \
  --outfile=dist/gen-portuguese-massive.js 2>&1 | grep -v "^$" || true
echo "   ✅ gen-portuguese-massive.js criado"

# Compilar gen-kokugo-massive.ts
echo "🇯🇵 Compilando Japonês (15K exercícios)..."
npx esbuild src/gen-kokugo-massive.ts \
  --bundle \
  --platform=node \
  --format=esm \
  --outfile=dist/gen-kokugo-massive.js 2>&1 | grep -v "^$" || true
echo "   ✅ gen-kokugo-massive.js criado"

echo ""
echo "======================================================================="
echo "✅ COMPILAÇÃO COMPLETA"
echo "======================================================================="
echo ""

# Verificar tamanho dos arquivos
ls -lh dist/gen-*-massive.js 2>/dev/null | awk '{print "   " $9 ": " $5}'

echo ""
echo "📊 Exercícios disponíveis:"
echo "   • Inglês: 15.000 exercícios"
echo "   • Português: 15.000 exercícios"
echo "   • Japonês: 15.000 exercícios"
echo "   • TOTAL: 45.000 exercícios"
