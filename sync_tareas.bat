@echo off
setlocal enabledelayedexpansion

REM === CAMBIO: Carpeta base en Y: ===
cd /d Y:\Estadistica\frontend

echo [%date% %time%] Iniciando sincronización >> sync.log

REM === PASO 1: Ejecutar el BAT principal de Python ===
echo [%date% %time%] Ejecutando sync_python.bat... >> sync.log
call "Y:\Estadistica\frontend\sync_python.bat"
if !errorlevel! neq 0 (
    echo [%date% %time%] ERROR en sync_python.bat codigo !errorlevel! >> sync.log
    exit /b 1
)

REM === PASO 2: Ejecutar notificaciones.js para enviar nuevos hechos ===
echo [%date% %time%] Ejecutando notificaciones.js... >> sync.log
"C:\Program Files\nodejs\node.exe" "Y:\Estadistica\backend\notificaciones.js" >> sync.log 2>&1
if !errorlevel! neq 0 (
    echo [%date% %time%] ADVERTENCIA en notificaciones.js codigo !errorlevel! >> sync.log
    REM No salir aquí - las notificaciones no son críticas
)

REM === PASO 3: Ejecutar estadistica.js con Node ===
REM Nota: NO hacemos npm install cada vez, solo correr el script
echo [%date% %time%] Ejecutando estadistica.js... >> sync.log
"C:\Program Files\nodejs\node.exe" "Y:\Estadistica\frontend\estadistica.js" >> sync.log 2>&1
if !errorlevel! neq 0 (
    echo [%date% %time%] ERROR en estadistica.js codigo !errorlevel! >> sync.log
    exit /b 1
)

echo [%date% %time%] Sincronización completada >> sync.log
exit /b 0
