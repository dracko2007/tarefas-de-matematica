#!/usr/bin/env bash
# Script para iniciar o Estudos Shougakkou e abrir o navegador.
# server.js agora serve o app (porta 8931) e a API (porta 9000) num único
# processo Node — não depende mais de python3.

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

echo "========================================================"
echo "       🎒 Estudos Shougakkou - Servidor Local"
echo "========================================================"
echo "Pasta: $DIR"
echo "Endereço: http://127.0.0.1:8931/index.html"
echo "========================================================"

cleanup() {
    echo ""
    echo "Encerrando servidor..."
    kill "$PID_SERVER" 2>/dev/null
    exit 0
}
trap cleanup SIGINT SIGTERM SIGHUP EXIT

if ! command -v node >/dev/null 2>&1; then
    echo "❌ Erro: Node.js não encontrado. Instale o Node.js para rodar o app."
    exit 1
fi

# Se a porta já está em uso, provavelmente já há um servidor rodando: não
# sobe uma segunda instância (evita "Address already in use" mascarado).
if command -v ss >/dev/null 2>&1 && ss -ltn "( sport = :8931 )" | grep -q LISTEN; then
    echo "ℹ️  Já existe um servidor na porta 8931. Reaproveitando a instância atual."
else
    echo "Iniciando servidor (App + API)..."
    node server.js &
    PID_SERVER=$!
    sleep 1
    if ! kill -0 "$PID_SERVER" 2>/dev/null; then
        echo "❌ O servidor não iniciou (veja o erro acima). Abortando."
        exit 1
    fi
fi

URL="http://127.0.0.1:8931/index.html"
echo "Abrindo navegador em $URL ..."
if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$URL" >/dev/null 2>&1 &
elif command -v google-chrome >/dev/null 2>&1; then
    google-chrome "$URL" >/dev/null 2>&1 &
elif command -v firefox >/dev/null 2>&1; then
    firefox "$URL" >/dev/null 2>&1 &
fi

echo ""
echo "✅ Servidor ativo!"
echo "Pressione Ctrl+C para encerrar."
echo ""

wait
