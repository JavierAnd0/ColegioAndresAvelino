# Visita 2026-12-28 12:00: actividades, críticos 3 y 4 (backend y edición)

Puntuación (de 24): detalle 13 → 14, admin 11 → 14.

## Qué cambió

### Backend (`colegio-backend`)
- `GET /api/activities/:id` solo devuelve actividades **aprobadas y activas**. Las pendientes, rechazadas o desactivadas responden 404, aunque alguien tenga el enlace.
- Nuevo `GET /api/activities/admin` (solo admin): lista las aprobadas, activas o no.
  - **Error encontrado:** el panel usaba el listado público, que solo trae las activas. Una actividad desactivada desaparecía al recargar y no se podía volver a activar.
- `PUT /api/activities/:id` solo cambia los grados si vienen en la petición.
  - **Error encontrado:** activar o desactivar enviaba solo `isActive`, y el backend dejaba los grados en `[]`.
- Nuevos tests en `src/tests/integration/activities.test.js` (8):
  - 404 para pendiente, rechazada y desactivada.
  - Listado del admin, y 401 sin sesión.
  - Desactivar conserva los grados.
  - Editar cambia el título, el tipo y los grados.

### Frontend
- **Editar en el admin:** botón con lápiz en cada fila (`aria-label` "Editar …").
  - Reutiliza el formulario de crear, ya relleno, con el título "Editar actividad" y el botón "Guardar cambios".
  - Si la actividad ya tiene archivo, enlaza "ver archivo actual"; uno nuevo lo reemplaza.
  - Al editar se envían también los campos vacíos, para poder borrar la descripción, la URL o los grados.
- El panel usa `activityService.getAdmin`.
- Los botones de grado del formulario tienen `aria-pressed`.
- **`FormField` (componente compartido):** la etiqueta ahora queda unida al campo aunque no se pase `name` (con `useId`), y el componente reenvía las demás props al input (por ejemplo `maxLength`). Antes, "Título" y los demás campos del admin no tenían nombre accesible. Ninguna otra pantalla pasa props extra, así que no cambia nada fuera de esta.

## Reescrito
- "Nueva Actividad" → "Nueva actividad" (o "Editar actividad" al editar).
- Nuevos: "Guardar cambios", "Cambios guardados", "No se pudieron guardar los cambios" y "Ya tiene un archivo: ver archivo actual. Si eliges otro, lo reemplaza."

## Autocomprobación
- **Backend real** (Express + MongoDB local) con el frontend compilado contra él:
  - Una actividad pendiente en `/actividades/[id]` → 404.
  - El panel lista la actividad desactivada.
  - Editar el título y cambiar los grados de 1° y 2° a 1° y 4° muestra "Cambios guardados" y actualiza la fila.
  - Desactivar y recargar: la actividad sigue en el panel, con los grados [1, 4] guardados en la base, y su página pública responde 404.
- **Tests del backend:** los 8 nuevos pasan. La suite completa tiene 50 fallos que ya estaban antes de este cambio (son los mismos con y sin él): los tests crean usuarios con los roles `editor` y `author`, que el modelo ya no acepta.
- `next build` OK. `record.js --check`: 5/5 enlaces, 47/47 handlers y 8/8 archivos.
- Biome: 23 errores, igual que antes; ninguno nuevo.

## Pendiente
- **Preguntar antes:**
  - `externalUrl` tiene `default: ''` y un índice único `sparse`. Las actividades sin URL guardan `''`, y el índice las trata como duplicadas: puede que la segunda actividad manual sin URL falle con "Ya existe una actividad con esa URL". Hay que confirmarlo en la base real antes de cambiar el índice.
  - Los tests del backend usan roles que ya no existen (`editor`, `author`).
- **Notorios de actividades:** filtros en la URL, búsqueda con espera, etiquetas accesibles en el listado, destino de las tarjetas, grados, paginación e imagen recortada.

## Sin comprobar
Subida de archivos real (Cloudinary no está configurado aquí), lector de pantalla y el panel a 375 px.
