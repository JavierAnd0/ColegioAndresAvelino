# Visita 2026-12-28 14:00: actividades, arreglo de los menores

Puntuación (de 24): listado 17 → 20, detalle 16 → 19, admin 16 → 17.

## Qué cambió
- **Una sola etiqueta de tipo:** nueva `molecules/ActivityTypePill.jsx`, con sus estilos en `lib/activityLabels.js`. Usa el mismo estilo que las categorías del blog: fondo claro, texto oscuro, sin mayúsculas ni mono. Reemplaza los `Badge` en mayúsculas mono de la tarjeta y del detalle.
- **Hero del listado:** se quitaron las dos manchas difusas, la textura de puntos y el eyebrow "RECURSOS EDUCATIVOS". El h1 pasa de `font-black` a `font-bold`. "educativas" sigue en verde, como "institucional" en el blog. El subtítulo sube a neutral-300. Se corrigió la línea de 1 px bajo la ola.
- **Tarjetas:**
  - Borde neutral-200 que se oscurece al pasar el ratón, sin sombra ni zoom de imagen y sin `transition-all`. Al pasar el ratón, el título se subraya.
  - El grado va en texto simple junto al tipo.
  - "Nuevo" y la pista de destino pasan a etiquetas blancas sobrias, sin mono, mayúsculas ni verde saturado.
  - La descripción sube a neutral-600 en `text-sm` (antes neutral-400 en `text-xs`, contraste ~2,6:1).
  - La fuente aparece como "Fuente: …" en `text-xs` neutral-500.
  - Sin imagen, se ve un gris liso con un icono tenue.
- **Detalle:**
  - Hero sin manchas ni puntos; "Actividades educativas" en texto normal; el grado en texto simple; h1 en `font-bold`.
  - "Fuente:" se lee: neutral-400 en `text-sm`, en lugar de mono neutral-600 sobre negro.
  - La imagen lleva borde en lugar de sombra fuerte.
  - El eyebrow "CONTENIDO" pasa a un h2 "El cuento" o "La lectura", y el texto a `text-lg` neutral-800, más cómodo para leer con niños.
  - La caja del PDF ya no tiene el cuadro rojo: muestra un icono neutro, un h2 "Archivo para descargar" y un botón brand-700.
  - "Ver fuente original" va subrayado, sin animación, y anuncia que se abre en otra pestaña.
  - "Volver a actividades" pasa a ser un enlace simple, como "Volver al blog".
  - Iconos decorativos con `aria-hidden`.
- **Admin:**
  - "✓ Feed válido — N artículo(s) · \"título\"" → "Feed válido: N artículos en \"título\"".
  - `transition-all` → `transition-colors` en las sugerencias de imagen.

## Reescrito
- Se quitó "RECURSOS EDUCATIVOS".
- Las etiquetas de tipo y de grado salen en minúsculas normales ("Cuento", "Preescolar a 4°") en lugar de "CUENTO" o "PREESCOLAR A 4°". "NUEVO" → "Nuevo".
- En la tarjeta, "Mundo Primaria" → "Fuente: Mundo Primaria".
- "CONTENIDO" → "El cuento", "La lectura" o "Contenido", según el tipo.
- "Archivo PDF disponible" / "Haz clic para abrir el documento en una nueva pestaña." → "Archivo para descargar" / "Se abre en otra pestaña para verlo o imprimirlo."
- "✓ Feed válido — N artículo(s) · \"x\"" → "Feed válido: N artículos en \"x\"".

## Autocomprobación
- `next build` contra una API simulada: OK.
- Capturas del listado y del detalle a 1280 y 375 px, y del detalle con PDF.
- "Volver" desde una actividad sigue regresando a `?tipo=cuento`.
- `record.js --check`: 5/5 enlaces, 54/54 handlers, 3/3 ids y 9/9 archivos.
- Detector sobre las 10 páginas y componentes de actividades: 0 avisos (antes 17 en la revisión inicial).
- Biome: 36 errores, igual que antes; ninguno nuevo.

## Pendiente
- **Preguntar antes:**
  - Que las tarjetas lleven siempre a la página de la actividad.
  - Reemplazar `confirm()` en todo el panel.
  - Revisar el índice único de `externalUrl` en la base real.
  - Arreglar los tests del backend que usan roles que ya no existen.

## Sin comprobar
Backend real en esta pasada, lector de pantalla, modo oscuro (el sitio no lo tiene), 768 y 1920 px, y zoom al 200%.
