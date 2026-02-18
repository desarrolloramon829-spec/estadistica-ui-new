"""
Script para agregar campos X e Y (coordenadas) a todos los shapefiles de una carpeta
Requisito: pip install pyshp
"""

import shapefile
import os
import glob

# Configuración
CARPETA_SHP = r"Z:\MAPA DEL DELITO\MAPAS DEL DELITO POR JURISDICCIONES\CRIA-UR-2024 - DE PRUEBA 1111"  # Carpeta de prueba

def agregar_coordenadas(ruta_shp):
    """Agrega campos X e Y con las coordenadas a un shapefile"""
    try:
        # Abrir shapefile en modo lectura
        sf = shapefile.Reader(ruta_shp)
        
        # Verificar si ya existen los campos X e Y
        nombres_campos = [field[0] for field in sf.fields[1:]]  # [1:] para saltar el campo DeletionFlag
        tiene_x = 'X' in nombres_campos
        tiene_y = 'Y' in nombres_campos
        
        if tiene_x and tiene_y:
            print(f"  ⏭️  {os.path.basename(ruta_shp)} ya tiene campos X e Y")
            return
        
        # Crear nuevo shapefile con los campos X e Y
        ruta_temp = ruta_shp.replace('.shp', '_temp.shp')
        w = shapefile.Writer(ruta_temp)
        
        # Copiar estructura de campos existentes
        w.fields = list(sf.fields)
        
        # Agregar campos X e Y si no existen
        if not tiene_x:
            w.field('X', 'N', decimal=6, size=10)
        if not tiene_y:
            w.field('Y', 'N', decimal=6, size=10)
        
        # Copiar registros y agregar coordenadas
        for i, shape_rec in enumerate(sf.iterShapeRecords()):
            shape = shape_rec.shape
            record = list(shape_rec.record)
            
            # Obtener coordenadas del punto
            if shape.points:
                x, y = shape.points[0]  # Primer punto (para puntos solo hay uno)
                
                # Agregar X e Y al registro
                if not tiene_x:
                    record.append(round(x, 6))
                if not tiene_y:
                    record.append(round(y, 6))
            else:
                # Si no hay geometría, agregar NULL
                if not tiene_x:
                    record.append(None)
                if not tiene_y:
                    record.append(None)
            
            # Escribir geometría y registro
            w.shape(shape)
            w.record(*record)
        
        # Cerrar archivos
        w.close()
        sf.close()
        
        # Reemplazar archivo original con el nuevo
        # Eliminar archivos originales (.shp, .shx, .dbf)
        for ext in ['.shp', '.shx', '.dbf', '.cpg', '.prj']:
            archivo_orig = ruta_shp.replace('.shp', ext)
            archivo_temp = ruta_temp.replace('.shp', ext)
            
            if os.path.exists(archivo_orig):
                os.remove(archivo_orig)
            
            if os.path.exists(archivo_temp):
                os.rename(archivo_temp, archivo_orig)
        
        print(f"  ✅ {os.path.basename(ruta_shp)} - Campos X e Y agregados")
        
    except Exception as e:
        print(f"  ❌ Error en {os.path.basename(ruta_shp)}: {str(e)}")

def main():
    # Buscar todos los archivos .shp en la carpeta Y SUBCARPETAS (recursivo)
    patron = os.path.join(CARPETA_SHP, "**", "*.shp")
    archivos_shp = glob.glob(patron, recursive=True)
    
    if not archivos_shp:
        print(f"❌ No se encontraron archivos .shp en: {CARPETA_SHP}")
        return
    
    print(f"📂 Encontrados {len(archivos_shp)} archivos shapefile en todas las subcarpetas")
    print(f"📍 Procesando...\n")
    
    for ruta_shp in archivos_shp:
        agregar_coordenadas(ruta_shp)
    
    print(f"\n🎉 Proceso completado - {len(archivos_shp)} archivos procesados")

if __name__ == "__main__":
    main()
