# -*- coding: utf-8 -*-
import os
import sys
import traceback

# Archivo de log para errores - escribir inmediatamente
LOG_ERROR = r'Y:\Estadistica\frontend\agregar_xy_qgis_error.log'

# Limpiar log anterior
try:
    open(LOG_ERROR, 'w').close()
except:
    pass

def log_error(mensaje):
    """Escribe mensajes de error al archivo"""
    try:
        with open(LOG_ERROR, 'a') as f:
            f.write(mensaje + '\n')
    except:
        pass

# Intentar importar GDAL
try:
    from osgeo import ogr
    log_error("OK: GDAL importado correctamente")
except ImportError as e:
    log_error("ERROR FATAL: No se pudo importar GDAL/osgeo")
    log_error("Error: " + str(e))
    sys.exit(1)

# Cambia la ruta al archivo de rutas
ARCHIVO_RUTAS = r'Y:/Estadistica/frontend/rutas_shp.txt'

# Modo silencioso si se pasa argumento --silent
SILENT = '--silent' in sys.argv

def log(mensaje):
    if not SILENT:
        print(mensaje)

try:
    log("=" * 80)
    log("ACTUALIZADOR DE COORDENADAS X,Y EN SHAPEFILES")
    log("=" * 80)
    log("")
    log_error("Iniciando script")

    # Verificar que el archivo de rutas existe
    if not os.path.exists(ARCHIVO_RUTAS):
        log("ERROR CRITICO: No se encontro archivo de rutas: " + ARCHIVO_RUTAS)
        log_error("ERROR CRITICO: No se encontro archivo de rutas: " + ARCHIVO_RUTAS)
        sys.exit(1)

    with open(ARCHIVO_RUTAS, 'r') as f:
        rutas = [line.strip() for line in f if line.strip()]

    total_shp = len(rutas)
    exitosos = 0
    fallidos = 0
    actualizados_totales = 0

    log("Shapefiles a procesar: " + str(total_shp))
    log("")
    log_error("Shapefiles a procesar: " + str(total_shp))

    for idx, shp_path in enumerate(rutas, 1):
        # Limpiar la ruta (manejar barras mixtas)
        shp_path = shp_path.replace('/', '\\')
        nombre = os.path.basename(shp_path)
        log("[" + str(idx) + "/" + str(total_shp) + "] " + nombre)
        
        # Verificar que el archivo existe antes de intentar abrirlo
        if not os.path.exists(shp_path):
            log("    ERROR: Archivo no encontrado en ruta: " + shp_path)
            log_error("[" + str(idx) + "] ERROR: Archivo no encontrado: " + shp_path)
            fallidos += 1
            continue
        
        try:
            ds = ogr.Open(shp_path, 1)
            if not ds:
                log("    ERROR: GDAL no pudo abrir el archivo (puede estar en uso)")
                log_error("[" + str(idx) + "] ERROR: GDAL no pudo abrir: " + shp_path)
                fallidos += 1
                continue

            layer = ds.GetLayer()
            if not layer:
                log("    ERROR: No hay capa en el shapefile")
                log_error("[" + str(idx) + "] ERROR: No hay capa")
                ds = None
                fallidos += 1
                continue
                
            layer_defn = layer.GetLayerDefn()

            # Verificar si ya existen X e Y
            tiene_x = any(layer_defn.GetFieldDefn(j).GetName().upper() == 'X' for j in range(layer_defn.GetFieldCount()))
            tiene_y = any(layer_defn.GetFieldDefn(j).GetName().upper() == 'Y' for j in range(layer_defn.GetFieldCount()))

            # Crear campos X e Y si no existen
            if not tiene_x:
                field_x = ogr.FieldDefn('X', ogr.OFTReal)
                field_x.SetWidth(11)
                field_x.SetPrecision(8)
                layer.CreateField(field_x)
                log("    Campo X creado")

            if not tiene_y:
                field_y = ogr.FieldDefn('Y', ogr.OFTReal)
                field_y.SetWidth(11)
                field_y.SetPrecision(8)
                layer.CreateField(field_y)
                log("    Campo Y creado")

            # Actualizar solo coordenadas VACIAS (NULL)
            actualizados = 0
            total_features = layer.GetFeatureCount()
            
            for feature in layer:
                geom = feature.GetGeometryRef()
                if geom and not geom.IsEmpty():
                    x_actual = feature.GetField('X')
                    y_actual = feature.GetField('Y')
                    
                    # Solo actualizar si X o Y son NULL
                    if (x_actual is None or y_actual is None or
    x_actual == 0 or y_actual == 0):
                        x = geom.GetX()
                        y = geom.GetY()
                        feature.SetField('X', x)
                        feature.SetField('Y', y)
                        layer.SetFeature(feature)
                        actualizados += 1

            ds = None
            
            if actualizados > 0:
                log("    OK: " + str(actualizados) + "/" + str(total_features) + " registros actualizados")
            else:
                log("    OK: Todos los registros ya tienen X,Y")
            
            exitosos += 1
            actualizados_totales += actualizados
            
        except Exception as e:
            log("    ERROR: " + str(e))
            log_error("[" + str(idx) + "] ERROR: " + str(e))
            log_error("TRACEBACK: " + traceback.format_exc())
            fallidos += 1

    log("")
    log("=" * 80)
    log("RESUMEN FINAL")
    log("=" * 80)
    log("Exitosos:  " + str(exitosos) + "/" + str(total_shp))
    log("Fallidos:  " + str(fallidos) + "/" + str(total_shp))
    log("Total de registros actualizados: " + str(actualizados_totales))
    log_error("RESUMEN: Exitosos " + str(exitosos) + ", Fallidos " + str(fallidos))
    
    sys.exit(0)
    
except Exception as e:
    log_error("ERROR FATAL: " + str(e))
    log_error("TRACEBACK: " + traceback.format_exc())
    sys.exit(1)