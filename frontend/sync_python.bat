@echo off

echo Cargando entorno y ejecutando script...
call C:\PROGRA~1\QGIS2~1.14\bin\o4w_env.bat
C:\PROGRA~1\QGIS2~1.14\bin\python.exe D:\Estadistica\frontend\agregar_xy_qgis.py

set PYTHON_ERROR=%ERRORLEVEL%
echo Codigo de error: %PYTHON_ERROR%

if %PYTHON_ERROR%==0 (
    echo.
    echo Notificando nuevos hechos...
    node D:\Estadistica\backend\notificaciones.js
)

exit /b %PYTHON_ERROR%
