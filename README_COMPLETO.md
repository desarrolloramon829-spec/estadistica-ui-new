# 📊 Sistema de Análisis Delictual Integrado - Estadística

## 🎯 Descripción General

Sistema completo de análisis, visualización y gestión de información delictual desarrollado en **React + Node.js + MySQL**. Permite mapificar delitos, generar estadísticas detalladas, crear informes automáticos y gestionar operadores y comisarías.

---

## 📋 Tabla de Contenidos

1. [Características Principales](#características-principales)
2. [Módulos del Sistema](#módulos-del-sistema)
3. [Instalación y Setup](#instalación-y-setup)
4. [Uso Detallado](#uso-detallado)
5. [Base de Datos](#base-de-datos)
6. [Tecnologías](#tecnologías)

---

## ⭐ Características Principales

### 🗺️ **Mapa Interactivo de Delitos**
- Visualización geoespacial de todos los delitos registrados
- Filtrado dinámico por jurisdicciones
- Visualización de capas: Comisarías, Jurisdicciones, Trailers/Garitas
- Iconos personalizados para diferentes tipos de puntos
- Búsqueda y zoom a ubicaciones específicas

### 📈 **Análisis Estadístico Avanzado**
- Estadísticas por comisaría, regional, jurisdicción
- Análisis de delitos por tipo, modalidad, mes, día, hora
- Gráficos interactivos (barras, líneas, pastel)
- Exportación de datos en Excel
- Comparativas entre períodos

### 📄 **Generador de Informes**
- Editor WYSIWYG basado en TipTap
- Inserción de logos, imágenes, tablas, gráficos
- Saltos de página automáticos
- Herramientas de dibujo libre
- Generación de PDF
- Posicionamiento libre de elementos

### 🤖 **Integración S.I.D.I.C (Generador Automático de Gráficos)**
- Generación automática de 4 gráficos por comisaría:
  - Delitos con modalidades
  - Análisis por días de la semana
  - Franja horaria
  - Medios de movilidad
- Inserta automáticamente en los informes
- Basado en datos geoespaciales de shapefiles

### 👥 **Gestión de Operadores**
- Registro y edición de operadores
- Asignación a comisarías
- Control de permisos y roles
- Autenticación segura
- Estado activo/inactivo

### 🏢 **Gestión de Comisarías**
- CRUD completo de comisarías
- Asignación a regionales
- Integración con datos geoespaciales
- Vinculación de shapefiles para análisis

### 🔒 **Seguridad**
- Autenticación con JWT
- Hash de contraseñas
- Control de acceso por rol
- Sesiones seguras

---

## 🏗️ Módulos del Sistema

### 1. **MAPA DELITOS** (`MapaDelitos.jsx`)

#### Funcionalidades:
- **Capas del Mapa:**
  - Capa base OpenStreetMap
  - Hechos delictuales (puntos rojos con popup)
  - Comisarías (icono de edificio)
  - Jurisdicciones (polígonos sombreados)
  - Trailers y Garitas (truck emoji / "P" en cuadrado)

- **Filtros Dinámicos:**
  - Panel colapsable de filtros
  - Filtrar por jurisdicciones
  - Checkbox para ocultar/mostrar comisarias
  - Búsqueda por nombre de lugar

- **Información Detallada:**
  - Click en punto = popup con detalles del delito
  - Información de comisaría, dirección, modalidad
  - Enlaces a búsquedas avanzadas

#### Archivos Relacionados:
- `webapp/src/pages/MapaDelitos.jsx` - Componente principal
- `webapp/src/pages/MapaDelitos.css` - Estilos
- `backend/routes/mapa.js` - API de datos geoespaciales

---

### 2. **ESTADÍSTICAS** (`Estadisticas.jsx`)

#### Funcionalidades:
- **Análisis por Niveles:**
  - Estadísticas del departamento
  - Por regional
  - Por comisaría
  - Por jurisdicción

- **Tipos de Análisis:**
  - **Resumen:** Total de hechos, resolución %, fechas
  - **Por Tipo de Delito:** Cantidad, porcentaje, comparativa
  - **Por Modalidad:** Análisis de modalidades de comisión
  - **Temporal:** Por mes, día de semana, hora
  - **Geográfico:** Delitos por zona/jurisdicción
  - **Movilidad:** Análisis de medios de transporte usados
  - **Armas:** Tipo de armas empleadas

- **Visualizaciones:**
  - Gráficos interactivos (Chart.js)
  - Tablas con datos detallados
  - Exportación a Excel con formato
  - Comparativas período a período

- **Filtros Avanzados:**
  - Rango de fechas
  - Selección de comisaría/regional/jurisdicción
  - Filtros por tipo de delito
  - Búsqueda de modalidades específicas

#### Archivos Relacionados:
- `webapp/src/pages/Estadisticas.jsx` - Componente principal
- `webapp/src/pages/Estadisticas.css` - Estilos
- `backend/routes/estadisticas.js` - API con cálculos

---

### 3. **GENERADOR DE INFORMES** (`GeneradorInformes.jsx`)

#### Funcionalidades Principales:

**A) Editor WYSIWYG:**
- Edición de texto enriquecido
- Negrita, cursiva, subrayado
- Alineación de texto
- Cambio de color y fuente
- Deshacer/Rehacer

**B) Inserción de Elementos:**
- Títulos y subtítulos
- Párrafos de texto
- Imágenes y logos
- Tablas
- Videos de YouTube
- Enlaces externos
- Saltos de página
- Cuadros de referencia flotantes

**C) Elementos Flotantes:**
- Posicionamiento libre (arrastrable)
- Redimensionable
- Control de profundidad (Z-index)
- Eliminación individual

**D) Herramientas de Dibujo:**
- Modo dibujo global
- Lápiz libre
- Líneas rectas
- Rectángulos
- Círculos
- Selector de color y grosor
- Limpiar dibujos

**E) Gestión de Archivos:**
- Guardar informe (localStorage/servidor)
- Cargar informe previo
- Exportar a PDF
- Limpieza de contenido

#### 🤖 Integración S.I.D.I.C:
- **Modal de Configuración:**
  - Selector de comisaría (cargado de BD)
  - Rango de fechas
  - Información de progreso

- **Proceso Automático:**
  1. Usuario selecciona comisaría y fechas
  2. Frontend envía datos a backend
  3. Backend ejecuta script Python de S.I.D.I.C
  4. Python genera 4 gráficos en PNG
  5. Backend convierte a base64
  6. Frontend inserta en editor TipTap
  7. Gráficos aparecen en el documento

- **Gráficos Generados:**
  - Delitos con Modalidades
  - Días de la Semana
  - Franja Horaria
  - Medios de Movilidad

#### Archivos Relacionados:
- `webapp/src/pages/GeneradorInformes.jsx` - Componente principal
- `webapp/src/pages/GeneradorInformes.css` - Estilos
- `webapp/src/components/EditorDocumento.jsx` - Editor TipTap
- `webapp/src/components/EditorTipTap.jsx` - Extensiones
- `webapp/src/context/InformeContext.jsx` - State management
- `backend/routes/sidic.js` - API de gráficos S.I.D.I.C
- `S.I.D.I.C/generar_solo_graficos.py` - Script Python

---

### 4. **GESTIÓN DE OPERADORES** 

#### Funcionalidades:
- **CRUD Completo:**
  - Crear nuevo operador
  - Editar información
  - Eliminar operador
  - Listar todos

- **Campos:**
  - Nombre
  - Usuario (único)
  - Email
  - Contraseña (hasheada)
  - Rol (admin, operador)
  - Comisaría asignada
  - Estado (activo/inactivo)
  - Fecha de registro

- **Seguridad:**
  - Contraseñas hasheadas con bcrypt
  - Validación de permiso
  - Solo admin puede gestionar operadores
  - Tokens JWT

#### Archivos Relacionados:
- `backend/routes/operadores.js` - API CRUD
- `backend/routes/auth.js` - Autenticación
- `backend/middleware/auth.js` - Verificación de tokens
- `webapp/src/pages/GestionOperadores.jsx` - Interfaz (si existe)

---

### 5. **GESTIÓN DE COMISARÍAS**

#### Funcionalidades:
- **CRUD Completo:**
  - Crear comisaría
  - Editar información
  - Eliminar
  - Listar todas

- **Campos:**
  - Nombre
  - Regional asignada
  - Dirección
  - Teléfono
  - Email
  - Ruta de shapefile (.dbf/.shp)
  - Coordenadas
  - Estado

- **Integración Geoespacial:**
  - Vinculación con shapefiles
  - Obtención de polígonos jurisdiccionales
  - Cálculo de hechos por comisaría

#### Archivos Relacionados:
- `backend/routes/regionales.js` - API de comisarías y regionales
- `backend/routes/mapa.js` - Datos geoespaciales

---

### 6. **CAPAS GEOESPACIALES**

#### Tipos de Capas:

**A) Hechos Delictuales:**
- Puntos rojos en mapa
- Información: delito, modalidad, lugar, fecha
- Popup interactivo
- Tabla de hechos filtrada

**B) Comisarías:**
- Icono de edificio
- Nombre y dirección
- Información de contacto

**C) Jurisdicciones:**
- Polígonos con colores distintos
- Transparencia (50%)
- Nombres de jurisdicciones
- Estadísticas por jurisdicción

**D) Trailers y Garitas:**
- Punto con emoji de truck (trailers)
- Punto con "P" en cuadrado (garitas)
- Información de nombre y dirección
- Importados desde shapefile

#### Archivos Relacionados:
- `backend/routes/mapa.js` - GeoJSON y datos
- `backend/routes/trailers.js` - Datos de trailers/garitas
- Base de datos: Tabla `trailers_garitas` (144 registros)

---

## 🚀 Instalación y Setup

### Requisitos Previos:
- Node.js 16+
- Python 3.12+
- MySQL/MariaDB
- Git

### Pasos de Instalación:

#### 1. Backend:
```bash
cd backend
npm install
node server.js
```

#### 2. Frontend:
```bash
cd webapp
npm install
npm run dev
```

#### 3. Dependencias Python (S.I.D.I.C):
```bash
cd S.I.D.I.C
python -m pip install -r requirements.txt
```

#### 4. Base de Datos:
```bash
mysql -u root -p < crear_tablas.sql
```

### Archivos de Inicio:
- `1-INICIAR-BACKEND.bat` - Inicia servidor Node
- `2-INICIAR-FRONTEND.bat` - Inicia servidor Vite
- `INICIAR-TODO.bat` - Inicia ambos
- `VERIFICAR-CONEXION.bat` - Verifica conectividad

---

## 📖 Uso Detallado

### Flujo 1: Análisis de Delitos en Mapa

1. **Abrir Mapa:**
   - Navega a "Mapa del Delito"
   - Se cargan automáticamente todos los delitos

2. **Filtrar por Jurisdicción:**
   - Haz clic en "Filtros" (panel colapsable)
   - Selecciona jurisdicciones
   - Los hechos se filtran automáticamente

3. **Ocultar Comisarías:**
   - En el panel de Jurisdicciones
   - Marca/desmarca "Ocultar Comisarías"

4. **Ver Detalles:**
   - Haz clic en cualquier punto rojo
   - Popup muestra: delito, modalidad, lugar, fecha
   - Opción de búsqueda avanzada

5. **Zoom y Navegación:**
   - Rueda del ratón para zoom
   - Arrastra para mover el mapa
   - Doble clic para centrar

---

### Flujo 2: Análisis Estadístico

1. **Seleccionar Nivel:**
   - Elige departamento, regional, comisaría o jurisdicción
   - Los datos se cargan dinámicamente

2. **Seleccionar Tipo de Análisis:**
   - Resumen general
   - Por tipo de delito
   - Por modalidad
   - Temporal (mes, día, hora)
   - Geográfico
   - Movilidad
   - Armas usadas

3. **Aplicar Filtros:**
   - Rango de fechas
   - Tipo de delito específico
   - Búsqueda de modalidad

4. **Ver Resultados:**
   - Gráfico interactivo arriba
   - Tabla detallada abajo
   - Información de totales y porcentajes

5. **Exportar a Excel:**
   - Botón "📊 Descargar Excel"
   - Archivo formateado con múltiples hojas
   - Gráficos incluidos

---

### Flujo 3: Crear Informe

1. **Abrir Generador:**
   - Click en "Generador de Informes"
   - Se abre editor TipTap

2. **Agregar Elementos:**
   - **Título:** Haz click en "H1"
   - **Texto:** Escribe normalmente o usa botón "Párrafo"
   - **Logo:** Click en "Logo/Imagen" → selecciona archivo
   - **Tabla:** Click en "Tabla" → configura filas/columnas
   - **Video:** Click en "Video YouTube" → pega URL
   - **Enlace:** Click en "Enlace" → texto + URL

3. **Formato:**
   - **Negrita:** Ctrl+B o botón B
   - **Cursiva:** Ctrl+I o botón I
   - **Subrayado:** Ctrl+U o botón U
   - **Color:** Selector de color en toolbar
   - **Alineación:** Botones left/center/right/justify

4. **Elementos Flotantes:**
   - Arrastra imágenes dentro del documento
   - Redimensiona con handle en esquina
   - Controla profundidad (Z-index)
   - Elimina con botón de basura

5. **Herramientas de Dibujo:**
   - Activa modo "🎨"
   - Selecciona herramienta (lápiz, línea, rect, círculo)
   - Elige color y grosor
   - Dibuja sobre el documento

6. **Generar Gráficos S.I.D.I.C:**
   - Click en "📊 Gráficos S.I.D.I.C"
   - Se abre modal
   - Selecciona comisaría
   - Define rango de fechas
   - Click "✨ Generar Gráficos"
   - 4 gráficos se insertan automáticamente

7. **Guardar/Exportar:**
   - **Guardar:** "💾 Guardar" (localStorage/servidor)
   - **Cargar:** "📥 Cargar" (recupera informe previo)
   - **PDF:** "📥 PDF" (descarga en PDF)
   - **Limpiar:** "🗑️ Limpiar" (borra todo)

---

### Flujo 4: Gestionar Operadores (Admin)

1. **Acceder a Gestión:**
   - Solo usuarios con rol "admin"
   - Menú → "Gestión de Operadores"

2. **Crear Operador:**
   - Click "+ Nuevo Operador"
   - Completa formulario:
     - Nombre
     - Usuario
     - Email
     - Contraseña
     - Rol (admin/operador)
     - Comisaría
   - Click "Guardar"

3. **Editar Operador:**
   - Busca en tabla
   - Click "✏️ Editar"
   - Modifica datos
   - Click "Guardar"

4. **Eliminar Operador:**
   - Busca en tabla
   - Click "🗑️ Eliminar"
   - Confirma

5. **Ver Detalles:**
   - Click en fila
   - Modal con toda la información
   - Historial de actividad (si existe)

---

### Flujo 5: Gestionar Comisarías (Admin)

1. **Acceder a Gestión:**
   - Menú → "Comisarías"

2. **Ver Comisarías:**
   - Tabla con todas las comisarías
   - Regional, nombre, dirección

3. **Crear Comisaría:**
   - Click "+ Nueva"
   - Completa:
     - Nombre
     - Regional
     - Dirección
     - Teléfono
     - Email
     - Shapefile
   - Click "Guardar"

4. **Editar Comisaría:**
   - Click "✏️ Editar"
   - Modifica datos
   - Click "Guardar"

5. **Eliminar Comisaría:**
   - Click "🗑️ Eliminar"
   - Confirma

6. **Ver Jurisdicción:**
   - Click en comisaría
   - Se muestra polígono en mapa

---

## 🗄️ Base de Datos

### Tablas Principales:

**1. `hechos` - Delitos Registrados**
```
- id (PK)
- id_comisaria (FK)
- delito (tipo)
- modalidad
- fecha
- hora
- lugar
- direccion
- victima
- modalidad_operacional
- coordenada_x, coordenada_y
- resuelto (0/1)
- resuelto_por
- observaciones
```

**2. `comisarias`**
```
- id (PK)
- nombre
- id_regional (FK)
- direccion
- telefono
- email
- ruta_dbf (shapefile)
- estado
```

**3. `regionales`**
```
- id (PK)
- nombre
- descripcion
```

**4. `jurisdicciones`**
```
- id (PK)
- nombre
- id_comisaria (FK)
- geometria (GeoJSON)
```

**5. `operadores`**
```
- id (PK)
- nombre
- usuario (UNIQUE)
- email
- password_hash
- rol (admin/operador)
- id_comisaria (FK)
- activo (0/1)
- fecha_creacion
```

**6. `trailers_garitas`**
```
- OBJECTID (PK, auto)
- NOMBRE
- DIRECCION
- JURISDIC
- TIPO (TRAILER/GARITA)
- X, Y (coordenadas)
- coord_x, coord_y
```

### Consultas Clave:

**Hechos por Comisaría:**
```sql
SELECT COUNT(*) as total, modalidad 
FROM hechos 
WHERE id_comisaria = ? 
GROUP BY modalidad
```

**Delitos por Período:**
```sql
SELECT COUNT(*) as total, MONTH(fecha) as mes 
FROM hechos 
WHERE DATE(fecha) BETWEEN ? AND ? 
GROUP BY MONTH(fecha)
```

**Estadísticas por Hora:**
```sql
SELECT HOUR(hora) as hora, COUNT(*) as total 
FROM hechos 
GROUP BY HOUR(hora) 
ORDER BY hora
```

---

## 🛠️ Tecnologías

### Frontend:
- **React 18+** - UI library
- **Vite** - Build tool
- **Leaflet + react-leaflet** - Mapas
- **TipTap + @tiptap** - Editor rich text
- **Chart.js** - Gráficos
- **Lucide React** - Iconos
- **CSS3** - Estilos

### Backend:
- **Node.js** - Runtime
- **Express.js** - Web framework
- **MySQL2** - Driver BD
- **JWT** - Autenticación
- **bcryptjs** - Hash de contraseñas
- **dotenv** - Variables de entorno

### Python:
- **Geopandas** - Lectura shapefiles
- **Pandas** - Análisis de datos
- **Matplotlib + Seaborn** - Gráficos
- **Shapely** - Geometría
- **PyOGR** - Lectura OGR

### Base de Datos:
- **MySQL/MariaDB** - Base de datos relacional
- **PostGIS** - (opcional) Análisis geoespacial

### Geoespacial:
- **Shapefiles (.shp, .dbf, .shx)** - Datos vectoriales
- **GeoJSON** - Formato intercambio
- **OpenStreetMap** - Mapa base

---

## 🔧 Configuración

### Variables de Entorno (.env):

**Backend:**
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password
DB_NAME=estadistica_delitos
JWT_SECRET=tu_secreto_seguro
PORT=3001
```

**Frontend:**
```
VITE_API_URL=http://localhost:3001
```

---

## 📊 Ejemplos de Uso

### Ejemplo 1: Analizar Delitos de una Comisaría
1. Abre Estadísticas
2. Selecciona comisaría "CRIA1"
3. Ve gráficos de tipos de delitos
4. Cambia a "Análisis Temporal"
5. Ve delitos por mes del año
6. Exporta a Excel

### Ejemplo 2: Crear Informe sobre Seguridad
1. Abre Generador de Informes
2. Agrega título "Informe de Seguridad 2026"
3. Agrega párrafo con resumen
4. Click "Gráficos S.I.D.I.C"
5. Selecciona comisaría y fechas
6. 4 gráficos se insertan automáticamente
7. Agrega conclusiones
8. Exporta a PDF

### Ejemplo 3: Visualizar Geografía de Delitos
1. Abre Mapa del Delito
2. Ve todos los delitos como puntos rojos
3. Filtra por "Jurisdicción Centro"
4. Ve solo delitos de esa zona
5. Observa polígonos de comisarías y jurisdicciones
6. Click en punto para detalles

---

## 🚨 Solución de Problemas

### Mapa no carga:
- Verifica conexión a internet (usa OpenStreetMap)
- Comprueba que backend está corriendo
- Revisa consola del navegador (F12)

### Estadísticas vacías:
- Verifica que hay datos en tabla `hechos`
- Comprueba fechas seleccionadas
- Verifica que comisaría tiene delitos

### Gráficos S.I.D.I.C no generan:
- Verifica que Python está instalado
- Ejecuta: `python -m pip install -r requirements.txt`
- Verifica ruta del shapefile en BD
- Revisa logs del backend

### PDF no descarga:
- Verifica que editor tiene contenido
- Prueba con navegador diferente
- Comprueba espacio en disco

---

## 📞 Soporte

Para más información consulta:
- Documentación de React: https://react.dev
- Leaflet: https://leafletjs.com
- TipTap: https://tiptap.dev
- Node.js: https://nodejs.org

---

## 📝 Changelog

### v1.0.0
- Sistema completo funcional
- Integración S.I.D.I.C
- Gestión de operadores
- Análisis estadístico completo
- Generador de informes

---

**Última Actualización:** Enero 2026
**Desarrollado con ❤️ para análisis de seguridad**
