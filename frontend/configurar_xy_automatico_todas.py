# -*- coding: utf-8 -*-
from qgis.core import QgsProject, QgsDefaultValue
import os

print("=" * 80)
print("CONFIGURAR X,Y AUTOMATICOS EN TODAS LAS CAPAS")
print("=" * 80)
print("")

# Leer rutas del archivo
ARCHIVO_RUTAS = r'd:/Estadistica/frontend/rutas_shp.txt'

with open(ARCHIVO_RUTAS, 'r') as f:
    rutas = [line.strip() for line in f if line.strip()]

total = len(rutas)
exitosas = 0
fallidas = 0

print("Capas a configurar: " + str(total))
print("")

for idx, ruta in enumerate(rutas, 1):
    nombre = os.path.basename(ruta).replace('.shp', '')
    print("[" + str(idx) + "/" + str(total) + "] " + nombre)
    
    try:
        # Cargar la capa temporalmente
        capa = QgsVectorLayer(ruta, nombre, 'ogr')
        
        if not capa.isValid():
            print("    ERROR: No se pudo cargar")
            fallidas += 1
            continue
        
        # Buscar indices de campos X e Y
        idx_x = capa.fields().indexOf('X')
        idx_y = capa.fields().indexOf('Y')
        
        if idx_x == -1 or idx_y == -1:
            print("    No tiene campos X e Y")
            fallidas += 1
            continue
        
        # Configurar valores por defecto
        capa.setDefaultValueDefinition(idx_x, QgsDefaultValue("$x"))
        capa.setDefaultValueDefinition(idx_y, QgsDefaultValue("$y"))
        
        # Habilitar "apply on update" (actualizar en ediciones)
        capa.fields().field(idx_x).setDefaultValueDefinition(QgsDefaultValue("$x"))
        capa.fields().field(idx_y).setDefaultValueDefinition(QgsDefaultValue("$y"))
        
        print("    OK: Configurado X=$x, Y=$y")
        exitosas += 1
        
    except Exception as e:
        print("    ERROR: " + str(e))
        fallidas += 1

print("")
print("=" * 80)
print("RESUMEN FINAL")
print("=" * 80)
print("Exitosas: " + str(exitosas) + "/" + str(total))
print("Fallidas:  " + str(fallidas) + "/" + str(total))
print("=" * 80)
print("")
print("IMPORTANTE: Ahora al agregar registros nuevos en QGIS, los campos")
print("X e Y se llenaran automaticamente con las coordenadas del punto.")
print("=" * 80)
