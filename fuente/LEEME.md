# Fuentes de la herramienta Proyección N-4 / Torre de control

Esta carpeta guarda el código con el que se arma la página. No la usa la página publicada: es el respaldo para poder seguir trabajando sin rehacer nada.

- `app.html`, `app.js`: página (proyección, Torre, buscador).
- `core.js`: lectura de IP19, IA10, IW38 y armado de la semana.
- `torre.js`: lectura y análisis de la Torre de control (tabla de puestos y catálogo de equipos GCON incluidos).
- `torretx.js` + `datos_fra.json`: arma la Torre desde transacciones SAP (IH06, IP16, IP18, IA10, IW38, MAF).
- `shim.js`: almacenamiento de la versión GitHub (data/base.json + navegador).
- `assemble.py`: arma el artefacto de Claude. `build_gh.py`: arma `index.html` para GitHub (copiar SOLO index.html; nunca sobrescribir data/base.json).
- `area/`: versión para otras áreas (sin datos de Flotación, filtro por área, datos en el navegador). `build_area.py` + `area_extra.py`.
- `scripts/cargar_semana.js`: carga una semana (IP19+IA10+IW38) y genera los archivos para data/base.json. `scripts/armar_torre.js`: arma una Torre desde transacciones.

Regla: agregar semanas o Torres sumando claves a data/base.json, sin modificar las existentes.

## Cargar semanas en el artefacto público (sin arrastrar archivos)
El artefacto es público y no acepta escrituras grandes desde Claude. Se publica un archivo `data/import2027.json` (lista de {id, meta, rows}) junto a la página, y un bloque al final de app (dentro del IIFE) lo lee al abrir: escribe cada semana solo si la guardada es más antigua (savedAt). Para otra carga, reemplazar ese archivo con publish_files.

## Avisos pendientes (pestaña "Avisos")
- `avisos.js`: código de la pestaña (ya va incluido dentro de `app.js`, antes de "Inicio"; el archivo suelto es respaldo).
- Datos: `data/avisos.json` (misma ruta en el artefacto). Se arma desde la pestaña Data del archivo Base_de_Datos_avisos_2026 (IW28: M1, prioridad 3, APRO/NUEV) cruzada con la IW38 de la semana; se excluyen órdenes NOTI, CTEC y CERR. La última carga cuenta como la semana indicada por Enrique (S50 al 16-12-2026).
- Para actualizar: reemplazar solo `data/avisos.json` (GitHub y artefacto). No toca data/base.json.
