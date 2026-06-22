# Generador de Hojas de Ruta

Herramienta rápida en Node.js para leer un Excel de equipos y generar un Excel resumen con rutas por ciudad, color y misión.

## Instalación

```powershell
npm install
```

## Uso

```powershell
npm start -- --input equipos.xlsx --output rutas.xlsx
```

Opciones útiles:

```powershell
npm start -- --input equipos.xlsx --output rutas.xlsx --attempts 1000
npm start -- --input equipos.xlsx --output rutas.xlsx --seed 12345
```

## Excel de entrada

La primera hoja debe tener cabeceras con estas columnas:

- `Iglesia`
- `Club`
- `ClubID`
- `IDEquipo`

El programa valida que `IDEquipo` empiece por `ClubID`.

## Excel de salida

El archivo generado contiene:

- `Rutas`: una fila por equipo con sus 6 ciudades y misiones.
- `Validación`: conteos por ronda, ciudad, color, misión y momento.
- `Incidencias`: errores o avisos si no se puede generar una solución.

## Vista HTML bonita

Después de generar `rutas.xlsx`, puedes crear una página legible por clubes:

```powershell
npm run html -- rutas.xlsx rutas.html
```

Abre `rutas.html` en el navegador. Incluye índice de clubes, rutas por equipo y botón de imprimir.

## Validación rápida

```powershell
npm test
```
