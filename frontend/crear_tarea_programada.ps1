# Script PowerShell para crear una tarea programada que sincronice cada 5 minutos
# Ejecuta en secuencia: agregar_xy_qgis.py PRIMERO, luego estadistica.js

# Crear un script batch que ejecute en secuencia
$batchScript = @"
@echo off
setlocal enabledelayedexpansion

cd /d D:\Estadistica\frontend

echo [%date% %time%] Iniciando sincronización >> sync.log

REM === PASO 1: Ejecutar el BAT principal ===
echo [%date% %time%] Ejecutando sync_python.bat... >> sync.log
call "D:\Estadistica\frontend\sync_python.bat"
if !errorlevel! neq 0 (
    echo [%date% %time%] ERROR en sync_python.bat codigo !errorlevel! >> sync.log
    exit /b 1
)

REM === PASO 2: Ejecutar el script JS con Node ===
echo [%date% %time%] Instalando dependencias... >> sync.log
call "C:\Program Files\nodejs\npm.cmd" install >> sync.log 2>&1
echo [%date% %time%] Ejecutando estadistica.js... >> sync.log
"C:\Program Files\nodejs\node.exe" "D:\Estadistica\frontend\estadistica.js" >> sync.log 2>&1
if !errorlevel! neq 0 (
    echo [%date% %time%] ERROR en estadistica.js codigo !errorlevel! >> sync.log
    exit /b 1
)

echo [%date% %time%] Sincronización completada >> sync.log
exit /b 0
"@

$batchPath = "D:\Estadistica\frontend\sync_tareas.bat"
Set-Content -Path $batchPath -Value $batchScript -Encoding ASCII

Write-Host "Batch script creado en: $batchPath"

# Crear accion de tarea programada que ejecute el batch directamente sin mostrar ventana
$action = New-ScheduledTaskAction -Execute "cmd.exe" -Argument "/c `"$batchPath`" >> sync.log 2>&1" -WorkingDirectory "D:\Estadistica\frontend"

# Crear trigger para ejecutarse cada 5 minutos
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date) -RepetitionInterval (New-TimeSpan -Minutes 5)

# Ejecutar con permisos del usuario actual
$principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType S4U

# Configuracion de la tarea
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -MultipleInstances Ignore

# Eliminar tarea existente si existe
try {
    Unregister-ScheduledTask -TaskName "SincronizarDelitos" -Confirm:$false -ErrorAction SilentlyContinue
    Write-Host "Tarea anterior eliminada."
} catch {
    Write-Host "No habia tarea anterior."
}

# Crear la tarea
Register-ScheduledTask -TaskName "SincronizarDelitos" -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Description "Sincroniza: 1) agregar_xy_qgis.py, 2) estadistica.js - cada 5 minutos" -Force

Write-Host ""
Write-Host "=== TAREA PROGRAMADA CREADA EXITOSAMENTE ==="
Write-Host "Nombre: SincronizarDelitos"
Write-Host "Frecuencia: Cada 5 minutos"
Write-Host ""
Write-Host "Orden de ejecucion:"
Write-Host "  1. agregar_xy_qgis.py (espera a terminar)"
Write-Host "  2. Pausa de 5 segundos"
Write-Host "  3. estadistica.js (se ejecuta solo despues que termina el paso 1)"
Write-Host ""
Write-Host "Archivo batch: $batchPath"
Write-Host "Log de ejecuciones: D:\Estadistica\frontend\sync.log"
Write-Host ""
Write-Host "Para ver la tarea: Get-ScheduledTask -TaskName 'SincronizarDelitos'"
Write-Host "Para ejecutar manualmente: Start-ScheduledTask -TaskName 'SincronizarDelitos'"
