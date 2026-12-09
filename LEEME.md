# Base de datos y cartografía — Mapa de radios escolares

## Uso
Para iniciar el proyecto, ejecutá `npm install` y luego `npm run dev`. Para compilarlo, ejecutá `npm run build`.

Vite sirve los archivos de `public/` desde la raíz del sitio.
- `/data/regiones.geojson`: 25 regiones educativas, coordenadas WGS84 (longitud, latitud), extraídas del HTML previo (fecha de fuente 2025-10-07).
- `/data/radios.json`: 45 registros de la hoja 1, filas 8–52 de Radios Mapeo.xlsx. Coordenadas decimales para Leaflet `[latitud, longitud]`; IDs asignados según orden de fila.
- `/images/radios/`: imágenes extraídas del Excel y convertidas a WebP (máximo 512 px por lado, sin ampliar); logo genérico compartido.
- `/images/logo-meb.png`: logo institucional del proyecto.

## Cartografía
Se ajustó la precisión a 0,000001 grados, se reconstruyó la cobertura con líneas nodificadas y caras poligonales asignadas a la región original que las contiene (en micro-solapes, primera coincidencia), se mantuvieron las caras no cubiertas como huecos y se simplificó con Shapely coverage_simplify, tolerancia 0,002 grados (no es un límite máximo de desplazamiento). Se omitieron atributos no necesarios, incluido region_label con texto de referentes territoriales. Resultado: 25 geometrías válidas, cobertura válida según GEOS (sin prueba de cierre de huecos), 9.119 coordenadas, 220.441 bytes frente a 12.540.397 bytes de GeoJSON original. Variación máxima de superficie angular tras simplificación respecto de la cobertura reconstruida: 0,071%. La cartografía proviene del proyecto anterior, no fue cotejada con una nueva fuente oficial.

## Registros y revisión
Se preservaron los datos de la planilla, salvo espacios exteriores, conversiones de coordenadas y campos vacíos o '-' de frecuencia como null. Se extrajeron URLs textuales, sin probar su disponibilidad ni transmisión en vivo. `regionGeografica` proviene del cruce con polígonos originales; `coincideRegionDeclarada` compara contra originales y simplificados. No equivale a verificar la dirección exacta. `mostrarEnMapa` excluye temporalmente Radio Corbeta (fila 35), cuyo punto corresponde a región 2 y no 18; el dato original queda intacto.

Imágenes: 41 registros tienen un dibujo asociado por posición en hoja, de los cuales 8 son el logo genérico MEB (deduplicado); cuatro sin imagen. Una asociación (fila 37) es provisional por la altura del dibujo. Las imágenes repetidas de la planilla son genéricas; no se inventaron logos.

### Observaciones para revisar con el equipo
- Fila 11, La hermosura: Distrito declarado La Plata, localidad Berisso; revisar denominación territorial.
- Fila 21, Voces en sintonía: Distrito Villa Ramallo, localidad Ramallo: revisar posible inversión o denominación.
- Fila 35, Radio Corbeta: Coordenadas en región 2; planilla declara región 18, Pinamar. No mostrar marcador hasta corregir o confirmar.
- Fila 37, Sol del Este: Imagen centrada en esta fila, pero se extiende sobre otras filas. Confirmar asociación antes de publicar.
- Fila 39, Soles al aire: Distrito declarado Ayacucho, localidad Mar de ajo; revisar coherencia. Región geográfica coincide con región 18.
- Fila 43, Voces Escolares: Distrito declarado Carmen de Patagones; revisar denominación distrital.
- Fila 45, A Cara de Perro: Distrito Punta Alta, localidad Coronel Rosales: revisar posible inversión o denominación.
- Fila 50, Radio escuela Secundaria 4: Frecuencia 108.5 informada; verificar antes de publicar.

Para el frontend: usar solo registros con `mostrarEnMapa: true` hasta resolver la ubicación de Radio Corbeta. Mostrar logos genéricos o fallback institucional cuando corresponda. No presentar frecuencia o enlace faltante como información confirmada. No se modificaron los archivos fuente.
