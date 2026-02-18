@echo off
setlocal enabledelayedexpansion

cd /d D:\Estadistica\frontend

echo [%date% %time%] Iniciando sincronizaci??n >> sync.log

REM === PASO 1: Ejecutar el BAT principal ===
echo [%date% %time%] Ejecutando sync_python.bat... >> sync.log
call "D:\Estadistica\frontend\sync_python.bat"
if !errorlevel! neq 0 (
    echo [%date% %time%] ERROR en sync_python.bat codigo !errorlevel! >> sync.log
    exit /b 1
)

REM === PASO 2: Ejecutar notificaciones.js para enviar nuevos hechos ===
echo [%date% %time%] Ejecutando notificaciones.js... >> sync.log
"C:\Program Files\nodejs\node.exe" "D:\Estadistica\backend\notificaciones.js" >> sync.log 2>&1
if !errorlevel! neq 0 (
    echo [%date% %time%] ADVERTENCIA en notificaciones.js codigo !errorlevel! >> sync.log
    REM No salir aquí - las notificaciones no son críticas
)

REM === PASO 3: Ejecutar el script JS con Node ===
echo [%date% %time%] Instalando dependencias... >> sync.log
call "C:\Program Files\nodejs\npm.cmd" install >> sync.log 2>&1
echo [%date% %time%] Ejecutando estadistica.js... >> sync.log
"C:\Program Files\nodejs\node.exe" "D:\Estadistica\frontend\estadistica.js" >> sync.log 2>&1
if !errorlevel! neq 0 (
    echo [%date% %time%] ERROR en estadistica.js codigo !errorlevel! >> sync.log
    exit /b 1
)

echo [%date% %time%] Sincronizaci??n completada >> sync.log
exit /b 0
