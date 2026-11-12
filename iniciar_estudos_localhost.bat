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

REM ---- 1) Ollama (IA local do Professor Virtual) ----
echo Verificando Ollama (IA local)...
where ollama > nul 2>&1
if errorlevel 1 goto sem_ollama
powershell -NoProfile -Command "try { (New-Object Net.Sockets.TcpClient).Connect('127.0.0.1',11434) } catch { exit 1 }" > nul 2>&1
if not errorlevel 1 goto ollama_ok
echo Iniciando Ollama...
start "Ollama" /min ollama serve
:ollama_wait
timeout /t 1 /nobreak > nul
powershell -NoProfile -Command "try { (New-Object Net.Sockets.TcpClient).Connect('127.0.0.1',11434) } catch { exit 1 }" > nul 2>&1
if errorlevel 1 goto ollama_wait
:ollama_ok
echo Ollama online. Verificando o modelo phi4-mini:3.8b-q4_K_M...
ollama list | findstr /C:"phi4-mini:3.8b-q4_K_M" > nul 2>&1
if errorlevel 1 (
  echo Modelo nao encontrado -- baixando 2,5 GB uma unica vez...
  ollama pull phi4-mini:3.8b-q4_K_M
)
REM keep_alive de 30 min: o modelo fica residente na RAM, senao cada lote de
REM exercicios paga de novo os ~45s de carga a frio.
echo Aquecendo o modelo em segundo plano (fica residente 30 min)...
start "" /min powershell -NoProfile -Command "try { Invoke-RestMethod -Uri 'http://127.0.0.1:11434/api/generate' -Method Post -ContentType 'application/json' -Body '{\"model\":\"phi4-mini:3.8b-q4_K_M\",\"prompt\":\"2+2\",\"stream\":false,\"keep_alive\":\"30m\",\"options\":{\"num_predict\":1}}' -TimeoutSec 300 } catch {}"
goto verificar_node
:sem_ollama
echo AVISO: Ollama nao encontrado -- o Professor Virtual usara o banco local de exercicios.

:verificar_node
where node > nul 2>&1
if errorlevel 1 goto sem_node

REM Libera as portas 8931/9000 caso um processo travado de sessao anterior
REM esteja com a 9000 ocupada -- isso derrubava o Node inteiro com
REM EADDRINUSE antes da API/TTS subir, mesmo com a 8931 livre.
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":8931 .*LISTENING"') do taskkill /F /PID %%p > nul 2>&1
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":9000 .*LISTENING"') do taskkill /F /PID %%p > nul 2>&1

REM server.js agora serve o app (porta 8931) e a API de voz/IA (porta 9000)
REM num unico processo -- nao precisa mais de Python.
start "Estudos Shougakkou - Servidor" cmd /k "cd /d ""%~dp0"" && node server.js"
goto aguardar_servidor

:sem_node
echo AVISO: Node.js nao encontrado. Instalando o Node.js voce ganha o app
echo completo (Matematica, Kokugo, Portugues, Ingles, chat, voz e Professor Virtual).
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
goto abrir_navegador

:aguardar_servidor
echo Aguardando o servidor (App) ficar online...
:servidor_wait
timeout /t 1 /nobreak > nul
powershell -NoProfile -Command "try { (New-Object Net.Sockets.TcpClient).Connect('127.0.0.1',8931) } catch { exit 1 }" > nul 2>&1
if errorlevel 1 goto servidor_wait
echo Aguardando a API/TTS (porta 9000) ficar online...
:api_wait
timeout /t 1 /nobreak > nul
powershell -NoProfile -Command "try { (New-Object Net.Sockets.TcpClient).Connect('127.0.0.1',9000) } catch { exit 1 }" > nul 2>&1
if errorlevel 1 goto api_wait
echo Servidor e API/TTS online.

:abrir_navegador
start "" "http://127.0.0.1:8931/index.html"
echo.
echo Tudo pronto! Ollama + servidor no ar, app aberto no navegador.
echo Nao feche a janela do servidor enquanto estiver usando o app.
timeout /t 3 /nobreak > nul
exit /b 0
