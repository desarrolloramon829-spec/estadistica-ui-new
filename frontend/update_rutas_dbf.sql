-- Script para actualizar rutas DBF de Z: a UNC en la base de datos
UPDATE comisarias
SET ruta_dbf = REPLACE(ruta_dbf, 'Z:', '\\\\ANALISIS-3\\Analisis-3')
WHERE ruta_dbf LIKE 'Z:%';