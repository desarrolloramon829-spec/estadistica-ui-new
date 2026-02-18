@echo off
title Verificar Conexion al Servidor
color 0B
echo ========================================
echo   VERIFICACION DE CONEXION
echo ========================================
echo.
echo Verificando conexion al servidor MySQL...
echo Servidor: 192.168.1.85
echo.
echo Haciendo ping...
echo.
ping -n 4 192.168.1.85
echo.
echo ========================================
if %errorlevel% equ 0 (
    color 0A
    echo   CONEXION EXITOSA
    echo.
    echo El servidor responde correctamente.
    echo Puedes usar el sistema sin problemas.
) else (
    color 0C
    echo   ERROR DE CONEXION
    echo.
    echo No se puede conectar al servidor.
    echo.
    echo Soluciones:
    echo 1. Verifica que estes conectado a la red local
    echo 2. Verifica que el servidor este encendido
    echo 3. Contacta al administrador de red
)
echo ========================================
echo.
pause
