// Lista los eventos que pueden haber quedado 5 horas antes de lo debido. SOLO LEE: no cambia nada.
// Uso, desde colegio-backend y con MONGODB_URI en .env: npm run list-shifted-events
import { pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Momento en que se publicó el arreglo (PR #30). Desde entonces la hora se guarda bien.
export const FIXED_AT = new Date('2026-12-28T22:45:55Z');

// El formulario enviaba la hora sin zona y el servidor la leía como UTC. Por eso, en un evento
// corrido, la hora que se quiso poner es la hora UTC guardada, y en Colombia se ve 5 horas antes.
export function classify({ startDate, endDate, isAllDay, createdAt, updatedAt }) {
  const start = startDate.getUTCHours() * 60 + startDate.getUTCMinutes();
  const end = endDate.getUTCHours() * 60 + endDate.getUTCMinutes();

  // Días completos: 00:00 a 23:59 en UTC es la marca del error; 05:00 UTC es la medianoche de Colombia
  if (start === 0 && (isAllDay || end === 23 * 60 + 59)) return 'corrido';
  if (isAllDay) return start === 5 * 60 ? 'bien' : 'revisar';

  if (createdAt >= FIXED_AT) return 'bien';
  if (!createdAt || updatedAt >= FIXED_AT) return 'revisar'; // Alguien pudo corregirlo ya

  const intendedHour = startDate.getUTCHours();
  if (intendedHour < 5) return 'bien'; // Se ve de noche; corrido habría sido de madrugada
  if (intendedHour < 11) return 'corrido'; // Se ve entre las 12 y las 6 a. m.; se quiso poner por la mañana
  return 'revisar';
}

const format = (date, timeZone) => date.toLocaleString('es-CO', {
  timeZone, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
});
const range = ({ startDate, endDate }, timeZone) => `${format(startDate, timeZone)}  a  ${format(endDate, timeZone)}`;

const GROUPS = {
  corrido: 'CORRIDOS: casi seguro que hay que sumarles 5 horas',
  revisar: 'POR REVISAR: la hora sola no lo aclara, compárala con la real',
  bien: 'BIEN: no hay que tocarlos',
};

export function report(events) {
  const lines = [];
  for (const [key, title] of Object.entries(GROUPS)) {
    const group = events.filter((event) => classify(event) === key);
    lines.push('', `${title} (${group.length})`);
    if (key === 'bien') continue;
    for (const event of group) {
      const edited = event.updatedAt >= FIXED_AT && event.createdAt < FIXED_AT;
      lines.push(
        '',
        `  ${event.title}${event.isAllDay ? ' [todo el día]' : ''}${event.isPublic === false ? ' [privado]' : ''}`,
        `    Se ve ahora:     ${range(event, 'America/Bogota')}`,
        `    Si está corrido: ${range(event, 'UTC')}`,
        `    Creado:          ${event.createdAt ? format(event.createdAt, 'America/Bogota') : 'sin fecha'}${edited ? ' (editado después del arreglo)' : ''}`,
        `    ID:              ${event._id}`,
      );
    }
  }
  return lines.join('\n');
}

async function main() {
  if (!process.env.MONGODB_URI) throw new Error('falta MONGODB_URI en el archivo .env');
  // Sin modelos y sin crear índices ni colecciones: la única operación es find()
  await mongoose.connect(process.env.MONGODB_URI, { autoIndex: false, autoCreate: false });
  const { host, name, db } = mongoose.connection;
  console.log(`Base de datos: ${name} en ${host}`);

  const all = await db.collection('events').find().sort({ startDate: 1 }).toArray();
  const events = all.filter((event) => event.startDate instanceof Date && event.endDate instanceof Date);
  console.log(`Eventos: ${all.length}`);
  if (events.length < all.length) console.log(`Sin fechas válidas, no se analizan: ${all.length - events.length}`);
  console.log(report(events));
  console.log('\nNo se cambió nada en la base de datos.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  dotenv.config({ quiet: true });
  try {
    await main();
  } catch (error) {
    console.error('No se pudo hacer la lista:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
