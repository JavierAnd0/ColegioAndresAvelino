# Visita 2026-12-28 13:00: actividades, arreglo de los notorios

Puntuación (de 24): listado 11 → 17, detalle 14 → 16, admin 14 → 16.

## Qué cambió
- **Estado en la URL** (`/actividades?grado=2&tipo=cuento&q=zorro&pagina=2`):
  - `actividades/page.jsx` pasa a ser de servidor: lee la URL y pide las actividades, los grados y los tipos en paralelo (caché de 60 s).
  - La interacción vive en el nuevo `organisms/ActivityList.jsx`.
  - Atrás y adelante funcionan, y se puede compartir "actividades de 2°". Sin JavaScript, el filtro y la página siguen funcionando.
- **Búsqueda con espera:** busca 400 ms después de la última tecla y reemplaza la entrada del historial, para no llenarlo. Al escribir "zorro" se hace una sola petición. Enter busca de inmediato, y hay un botón "Borrar búsqueda".
- **Etiquetas visibles:** "Grado", "Tipo" y "Buscar". La primera opción de cada filtro es "Todos", en lugar de que la etiqueta haga de opción. El buscador es `type="search"` dentro de `role="search"`.
- **Contador y filtros:** "N actividades" con un enlace "Quitar filtros" (`aria-live`).
- **Vacíos distintos:**
  - Con filtros: "Ninguna actividad coincide con estos filtros".
  - Sin actividades: "Todavía no hay actividades".
  - Página inexistente: "Esta página ya no tiene actividades", con un enlace a la primera.
- **Paginación** como la del blog: `1 … 4 5 6 … 12` con enlaces reales, nombres accesibles y `aria-current`. Al cambiar de página vuelve arriba. `pageItems` pasa a `lib/pagination.js`, compartido con el blog.
- **Tarjetas:**
  - La pista de destino dice "Leer aquí", "PDF" o "Sitio externo" (antes "In-app", y el sitio externo no tenía ninguna).
  - Las que abren en otra pestaña lo anuncian al lector de pantalla.
  - Los grados se resumen en una sola etiqueta: "Preescolar a 4°" o "1° y 2°", en vez de "5 GRADOS". Lo hace el nuevo `lib/activityLabels.js`.
  - La grilla es una lista `ul`.
- **Detalle:**
  - "Volver" regresa al listado tal como se dejó, con sus filtros y su página (el nuevo `BackToActivities` lo guarda en `sessionStorage`). Si se entró por un enlace compartido, va al listado completo.
  - La imagen ya no se recorta (`object-contain`, hasta 36rem), para que las hojas para colorear se vean completas.
  - Los grados usan el mismo texto que la tarjeta y el filtro.
- **Admin:**
  - Los botones de activar, desactivar, eliminar, ver recurso, y editar y eliminar fuente tienen `aria-label` con el nombre de la actividad o la fuente.
  - Las pestañas tienen `role="tablist"`, `role="tab"` y `aria-selected`.
  - El select de móvil tiene etiqueta.
  - Avisa "Se muestran las 100 actividades más recientes de N" cuando hay más de 100.

## Reescrito
- "Todos los grados" y "Tipo de actividad" (primeras opciones) → etiquetas "Grado" y "Tipo", con la opción "Todos".
- "Buscar actividad..." → etiqueta "Buscar" y placeholder "Título o tema".
- "No hay actividades disponibles" / "Prueba con otros filtros o vuelve más tarde." → "Ninguna actividad coincide con estos filtros" / "Prueba con otro grado, tipo o palabra.", y sin filtros "Todavía no hay actividades" / "Vuelve pronto: se publican cada semana."
- Nuevos: "Esta página ya no tiene actividades", "Hay N en total, repartidas en M páginas.", "Ir a la primera página", "Quitar filtros" y "N actividades".
- "In-app" → "Leer aquí". Nuevo: "Sitio externo".
- "5 GRADOS" / "Pre" → "Preescolar a 4°", "1° y 2°" y "Preescolar".
- Admin, nuevo: "Se muestran las N actividades más recientes de M."

## Autocomprobación
- `next build` contra una API simulada: OK.
- En el navegador, a 1280 px:
  - Las tres etiquetas están unidas a su campo.
  - Grado 2 y tipo Cuento dejan la URL en `?grado=2&tipo=cuento` y muestran 5 actividades.
  - Escribir "zorro" hace 1 petición.
  - Abrir una actividad y pulsar "Volver" regresa a `?grado=2&tipo=cuento&q=zorro` con "zorro" en el buscador.
  - La página 2 queda marcada con `aria-current` y la vista vuelve arriba; Atrás regresa a la página 1.
  - `?pagina=99` muestra su aviso, y una búsqueda sin resultados muestra el vacío con filtros.
  - Sin JavaScript, `?tipo=juego` muestra 5 tarjetas con el filtro seleccionado.
- Capturas a 1280 y 375 px.
- **`record.js --check`:** 3/5 enlaces y 53/60 handlers. Lo que falta se reemplazó a propósito:
  - Los dos enlaces a `/actividades` del detalle ahora son `BackToActivities`, que lleva al último listado.
  - `handleGradeChange`, `handleTypeChange`, `handleSearchChange` y `setPage` pasaron a ser navegación por URL.
  - `loadFilters` y `retry` ahora son `router.refresh()`.
- Detector: 13 avisos, todos menores (estilo, para la siguiente pasada). No queda ninguno notorio.
- Biome: 39 errores, igual que antes. Los nuevos archivos traen la ola SVG sin título (copiada del hero anterior) y el aviso de usar `<search>` en lugar de `role="search"`.

## Exentos o pendientes
- **Preguntar antes:**
  - Que todas las tarjetas lleven a la página de la actividad, en lugar de abrir el PDF o el sitio externo directamente. Cambia la navegación.
  - `confirm()` para eliminar: es la convención de todo el panel (9 pantallas). Cambiarlo es un trabajo aparte.
- **Menores (estilo):** el hero con manchas, eyebrow y degradado, las etiquetas en mayúsculas mono, la descripción en gris claro y el zoom al pasar el ratón.

## Sin comprobar
Backend real (esta pasada usó la API simulada), lector de pantalla, 768 y 1920 px, y zoom al 200%.
