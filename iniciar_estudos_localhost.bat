@echo off
setlocal
chcp 65001 > nul
title Estudos Shougakkou - Servidor Local

cd /d "%~dp0"
if not exist app.js (
  echo Compilando o app pela primeira vez...
  call npm install --no-audit --no-fund
  call npm run build
)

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

REM Se as portas 8931/9000 ja estiverem em uso por outro programa, o Node avisa (EADDRINUSE);
REM este script nao encerra processos alheios.

REM server.js agora serve o app (porta 8931) e a API de voz/IA (porta 9000)
REM num unico processo -- nao precisa mais de Python.
start "Estudos Shougakkou - Servidor" cmd /k "cd /d ""%~dp0"" && node server.js"
goto aguardar_servidor

:sem_node
echo ERRO: Node.js nao encontrado. Instale o Node.js (https://nodejs.org) e abra este arquivo de novo.
echo (Um servidor "so de arquivos" nao e usado: ele exporia o .env e a pasta data.)
pause
exit /b 1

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
