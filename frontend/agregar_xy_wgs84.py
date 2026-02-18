import glob
import os
from osgeo import ogr, osr

CARPETA = r"Z:\MAPA DEL DELITO\MAPAS DEL DELITO POR JURISDICCIONES\CRIA-UR-2024 - DE PRUEBA 1111"

# Buscar archivos .shp (sin recursivo para Python 2)
archivos_shp = []
for root, dirs, files in os.walk(CARPETA):
    for file in files:
        if file.endswith('.shp'):
            archivos_shp.append(os.path.join(root, file))

print("Encontrados " + str(len(archivos_shp)) + " shapefiles\n")

# Definir transformación a WGS84 (lat/long)
target_srs = osr.SpatialReference()
target_srs.ImportFromEPSG(4326)  # WGS84

for shp_path in archivos_shp:
    ds = ogr.Open(shp_path, 1)  # 1 = modo escritura
    if not ds:
        continue
    
    layer = ds.GetLayer()
    layer_defn = layer.GetLayerDefn()
    
    # Obtener sistema de coordenadas de origen
    source_srs = layer.GetSpatialRef()
    
    # Si no tiene SRS definido, asumir Web Mercator (EPSG:3857)
    if not source_srs:
        print("ADVERTENCIA: " + os.path.basename(shp_path) + " no tiene SRS, asumiendo EPSG:3857")
        source_srs = osr.SpatialReference()
        source_srs.ImportFromEPSG(3857)
    
    # Crear transformación solo si es necesario
    transform = None
    if not source_srs.IsSame(target_srs):
        transform = osr.CoordinateTransformation(source_srs, target_srs)
    
    # Verificar si ya existen X e Y
    tiene_x = False
    tiene_y = False
    for i in range(layer_defn.GetFieldCount()):
        field_name = layer_defn.GetFieldDefn(i).GetName()
        if field_name == 'X':
            tiene_x = True
        if field_name == 'Y':
            tiene_y = True
    
    if not tiene_x:
        field_x = ogr.FieldDefn('X', ogr.OFTReal)
        field_x.SetWidth(12)
        field_x.SetPrecision(8)
        layer.CreateField(field_x)
    
    if not tiene_y:
        field_y = ogr.FieldDefn('Y', ogr.OFTReal)
        field_y.SetWidth(12)
        field_y.SetPrecision(8)
        layer.CreateField(field_y)
    
    # Actualizar coordenadas
    contador = 0
    for feature in layer:
        geom = feature.GetGeometryRef()
        if geom:
            if transform:
                # Clonar y transformar
                geom_transformed = geom.Clone()
                geom_transformed.Transform(transform)
                x = geom_transformed.GetX()
                y = geom_transformed.GetY()
            else:
                # Ya está en WGS84
                x = geom.GetX()
                y = geom.GetY()
            
            feature.SetField('X', x)
            feature.SetField('Y', y)
            layer.SetFeature(feature)
            contador += 1
    
    ds = None
    print("OK! " + os.path.basename(shp_path) + " - " + str(contador) + " puntos procesados")

print("\nProceso completado!")
