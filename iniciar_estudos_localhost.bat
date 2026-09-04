@echo off
setlocal
chcp 65001 > nul
title Estudos Shougakkou - Servidor Local

cd /d "%~dp0"

echo ========================================================
echo        Estudos Shougakkou - Servidor Local
echo ========================================================
echo.
echo Pasta: %CD%
echo Endereco: http://127.0.0.1:8931/index.html
echo.

where node > nul 2>&1
if errorlevel 1 goto sem_node

REM server.js agora serve o app (porta 8931) e a API de voz/IA (porta 9000)
REM num unico processo -- nao precisa mais de Python.
start "Estudos Shougakkou - Servidor" cmd /k "cd /d ""%~dp0"" && node server.js"
goto abrir_navegador

:sem_node
echo AVISO: Node.js nao encontrado. Instalando o Node.js voce ganha o app
echo completo (Matematica, Kokugo, Portugues, Ingles, chat e voz).
echo Tentando abrir so os arquivos estaticos com Python (sem chat/voz)...
echo.
where py > nul 2>&1
if not errorlevel 1 goto iniciar_py
where python > nul 2>&1
if not errorlevel 1 goto iniciar_python
where python3 > nul 2>&1
if not errorlevel 1 goto iniciar_python3

echo ERRO: nem Node.js nem Python foram encontrados neste computador.
echo Instale o Node.js (recomendado) ou o Python e marque "Add to PATH".
pause
exit /b 1

:iniciar_py
start "Estudos Shougakkou - Servidor (sem chat/voz)" cmd /k "cd /d ""%~dp0"" && py -m http.server 8931 --bind 127.0.0.1"
goto abrir_navegador

:iniciar_python
start "Estudos Shougakkou - Servidor (sem chat/voz)" cmd /k "cd /d ""%~dp0"" && python -m http.server 8931 --bind 127.0.0.1"
goto abrir_navegador

:iniciar_python3
start "Estudos Shougakkou - Servidor (sem chat/voz)" cmd /k "cd /d ""%~dp0"" && python3 -m http.server 8931 --bind 127.0.0.1"

:abrir_navegador
echo Aguardando o servidor iniciar...
timeout /t 2 /nobreak > nul
start "" "http://127.0.0.1:8931/index.html"
echo.
echo O aplicativo foi aberto no navegador.
echo Nao feche a janela do servidor enquanto estiver usando o app.
timeout /t 3 /nobreak > nul
exit /b 0
