# Base de datos y cartografía — Mapa de radios escolares

## Uso
Ejecutá `npm install` y luego `npm run dev` para desarrollar. Usá `npm run lint` para revisar el código, `npm run build` para compilar y `npm run preview` para probar la compilación. Vite sirve los archivos de `public/` desde la raíz del sitio.
- `/data/regiones.geojson`: 25 regiones educativas, coordenadas WGS84 (longitud, latitud), extraídas del HTML previo (fecha de fuente 2025-10-07).
- `/data/radios.json`: 45 registros de la hoja 1, filas 8–52 de Radios Mapeo.xlsx. Coordenadas decimales para Leaflet `[latitud, longitud]`; IDs asignados según orden de fila.
- `/images/radios/`: imágenes extraídas del Excel y convertidas a WebP (máximo 512 px por lado, sin ampliar); logo genérico compartido.
- `/images/logo-meb.png`: logo institucional del proyecto.

## Cartografía
Se ajustó la precisión a 0,000001 grados, se reconstruyó la cobertura con líneas nodificadas y caras poligonales asignadas a la región original que las contiene (en micro-solapes, primera coincidencia), se mantuvieron las caras no cubiertas como huecos y se simplificó con Shapely coverage_simplify, tolerancia 0,002 grados (no es un límite máximo de desplazamiento). Se omitieron atributos no necesarios, incluido region_label con texto de referentes territoriales. Resultado: 25 geometrías válidas, cobertura válida según GEOS (sin prueba de cierre de huecos), 9.119 coordenadas, 220.441 bytes frente a 12.540.397 bytes de GeoJSON original. Variación máxima de superficie angular tras simplificación respecto de la cobertura reconstruida: 0,071%. La cartografía proviene del proyecto anterior, no fue cotejada con una nueva fuente oficial.

## Registros y revisión — actualización 09/12/2026
Se preservaron los datos de la planilla salvo normalización de campos y las correcciones facilitadas por el usuario. Se extrajeron URLs textuales, sin probar su disponibilidad ni transmisión en vivo. `regionGeografica` identifica la región que contiene el punto; las dos nuevas coordenadas se verificaron contra los polígonos originales y simplificados. Los 45 registros coinciden con la región declarada en la cartografía simplificada y tienen `mostrarEnMapa: true`. Esto no verifica la dirección exacta.

- Radio Corbeta (fila 35): coordenadas actualizadas a -37.11214878333559, -56.867286467939806. Región 18, Pinamar. Marcador habilitado.
- Soles al aire (fila 39): coordenadas actualizadas a -36.68315563083541, -56.677068911736534. Distrito La Costa (Partido de La Costa), localidad Mar de Ajó, región 18.
- Las demás observaciones territoriales y de asociación de logo de la revisión anterior fueron dadas por correctas por el usuario; se conservan esos datos sin cambios y se retiran esas alertas.
- Radio escuela Secundaria 4 (fila 50): frecuencia 108.5 pendiente de confirmación. Se conserva el valor original, pero se recomienda no mostrarlo públicamente como frecuencia verificada.

`ubicacionOriginal` conserva el texto de coordenadas de la planilla original para trazabilidad; el frontend debe usar exclusivamente `latitud` y `longitud` como ubicación vigente. No se modificó el Excel fuente.

Imágenes: 41 registros tienen imagen asociada (8 con logo genérico MEB); cuatro sin imagen. Mostrar el fallback institucional cuando corresponda. No cargar todos los logos al iniciar el mapa. No presentar enlaces como transmisiones en vivo sin comprobarlo.
