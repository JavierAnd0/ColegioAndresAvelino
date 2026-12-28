# Visita 2026-12-28 11:00: actividades, arreglo de los críticos

Puntuación (de 24): listado 9 → 11, detalle 9 → 13.

## Qué cambió
1. **Error que parecía vacío** (`actividades/page.jsx`):
   - Si la API falla, se ve "No pudimos cargar las actividades" con **Reintentar** (`role="alert"`), en vez de "No hay actividades disponibles". El error se reporta a Sentry.
   - Si solo fallan los grados y tipos de los filtros, se avisa debajo de los filtros, con su propio Reintentar.
   - El Reintentar del listado también recarga los filtros si habían fallado.
2. **Detalle en el servidor** (`actividades/[id]/page.jsx`):
   - Ahora es un componente de servidor con caché de 60 s, igual que el post del blog.
   - Una actividad inexistente o un id inválido responde **404** con `not-found.jsx`: "Actividad no encontrada".
   - Si la API cae, responde **500** con `error.jsx`: "No pudimos cargar esta actividad", con Reintentar y un enlace al listado.
   - Cada actividad tiene su título, descripción, imagen de Open Graph y URL canónica. Al compartirla por WhatsApp se ve su nombre.
   - El HTML ya trae el contenido: se quitó el spinner inicial.
   - Los dos "Volver" pasan de `<button onClick={router.push}>` a enlaces `<Link href="/actividades">`.

## Reescrito
- "No se encontró la actividad" (texto bajo el título) → "Puede que el enlace esté mal escrito o que la actividad ya no esté disponible."
- Nuevo: "No pudimos cargar las actividades" / "El servidor no respondió. Revisa tu conexión e inténtalo de nuevo." / "Reintentar".
- Nuevo: "No se pudieron cargar los grados y tipos para filtrar." / "Reintentar".
- Nuevo: "No pudimos cargar esta actividad" / "Ver todas las actividades".

## Autocomprobación
- `next build` contra una API simulada: OK. `/actividades/[id]` pasa a ser dinámica (ƒ).
- Activo: 200, con `<title>` y `og:title` "El zorro y las uvas", y el título presente en el HTML del servidor.
- Inexistente: 404. Id inválido (la API responde 400): 404.
- API caída: el listado muestra la alerta y el detalle responde 500 con la pantalla de error. Al volver la API, Reintentar carga 12 tarjetas y 7 opciones de grado.
- "Volver a actividades" navega al listado.
- `record.js --check`: 3/3 enlaces y 4/4 archivos. Faltan los 3 handlers `onClick router.push` del detalle: se reemplazaron a propósito por enlaces reales, que hacen lo mismo y además se pueden abrir en otra pestaña.
- Biome en `src/app/actividades`: 4 errores (antes 6), ninguno nuevo.

## Pendiente
- **Preguntar antes:**
  - Que el backend devuelva 404 para actividades no aprobadas o inactivas. Hoy el detalle muestra cualquier actividad cuyo id se conozca.
  - Agregar la edición de actividades en el admin.
- **Notorios:** filtros en la URL, búsqueda con espera, etiquetas accesibles, destino de las tarjetas, grados, paginación e imagen recortada.

## Sin comprobar
Backend real, lector de pantalla, 768 y 1920 px, zoom al 200% y rendimiento.
