with open('D:\\Estadistica\\frontend\\rutas_shp.txt', 'r', encoding='utf-8') as f:
    rutas = [line.strip() for line in f if line.strip()]
print('Total rutas:', len(rutas))
if rutas:
    print('Primera ruta:', rutas[0])
else:
    print('No hay rutas')