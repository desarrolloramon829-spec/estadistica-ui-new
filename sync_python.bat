@echo off
REM ===============================================
REM sync_python.bat - Ejecuta Python + notificaciones
REM ===============================================

echo [%date% %time%] Cargando entorno QGIS y ejecutando script...

REM === Ajustar la ruta de QGIS en el server ===
call "C:\PROGRA~1\QGIS2~1.14\bin\o4w_env.bat"

REM === Ejecutar Python sobre el script en Y: ===
"C:\PROGRA~1\QGIS2~1.14\bin\python.exe" "Y:\Estadistica\frontend\agregar_xy_qgis.py" --silent

set PYTHON_ERROR=%ERRORLEVEL%
echo [%date% %time%] Codigo de error Python: %PYTHON_ERROR%

REM === Si Python salió OK, ejecutar notificaciones ===
if %PYTHON_ERROR%==0 (
    echo [%date% %time%] Ejecutando notificaciones.js...
    "C:\Program Files\nodejs\node.exe" "Y:\Estadistica\backend\notificaciones.js"
)

exit /b %PYTHON_ERROR%
