# Script para agregar campos X e Y a un shapefile especifico
# Ejecutar en QGIS Python Console: exec(open(r'D:\Estadistica\frontend\agregar_xy_una_comisaria.py').read())

from osgeo import ogr
import os

# Ruta al shapefile especifico
shp_path = r'Z:\MAPA DEL DELITO\MAPAS DEL DELITO POR JURISDICCIONES\CRIA2-URC-2020\MAPA DELICTUAL CRIA 2-URC\MAPA DELICTUAL CRIA2-URC-2020.shp'

print("Procesando: " + shp_path)

# Abrir shapefile
driver = ogr.GetDriverByName('ESRI Shapefile')
ds = driver.Open(shp_path, 1)  # 1 = modo escritura

if ds:
    layer = ds.GetLayer()
    layer_defn = layer.GetLayerDefn()
    
    # Verificar si los campos ya existen
    field_names = [layer_defn.GetFieldDefn(i).GetName() for i in range(layer_defn.GetFieldCount())]
    
    tiene_x = 'X' in field_names
    tiene_y = 'Y' in field_names
    
    # Crear campos si no existen
    if not tiene_x:
        field_x = ogr.FieldDefn('X', ogr.OFTReal)
        field_x.SetWidth(12)
        field_x.SetPrecision(8)
        layer.CreateField(field_x)
        print("Campo X creado")
    else:
        print("Campo X ya existe")
    
    if not tiene_y:
        field_y = ogr.FieldDefn('Y', ogr.OFTReal)
        field_y.SetWidth(12)
        field_y.SetPrecision(8)
        layer.CreateField(field_y)
        print("Campo Y creado")
    else:
        print("Campo Y ya existe")
    
    # Calcular coordenadas para cada feature
    contador = 0
    for feature in layer:
        geom = feature.GetGeometryRef()
        if geom:
            point = geom.GetPoint(0)
            feature.SetField('X', point[0])
            feature.SetField('Y', point[1])
            layer.SetFeature(feature)
            contador += 1
    
    print("Coordenadas calculadas para " + str(contador) + " registros")
    
    # Mostrar ejemplo de primeros valores
    layer.ResetReading()
    feature = layer.GetNextFeature()
    if feature:
        print("\nEjemplo de valores:")
        print("X: " + str(feature.GetField('X')))
        print("Y: " + str(feature.GetField('Y')))
    
    ds = None
    print("\nProceso completado exitosamente")
else:
    print("ERROR: No se pudo abrir el shapefile")
