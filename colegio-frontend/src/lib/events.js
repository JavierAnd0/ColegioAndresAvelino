// Categorías de eventos (deben coincidir con las del backend). Un solo lugar para
// el nombre y el color de cada una en el calendario.
export const eventCategories = [
    { value: 'academico', label: 'Académico',  filterLabel: 'Académicos',  dot: 'bg-blue-600',    pill: 'bg-blue-50 text-blue-800' },
    { value: 'deportivo', label: 'Deportivo',  filterLabel: 'Deportivos',  dot: 'bg-brand-600',   pill: 'bg-brand-50 text-brand-800' },
    { value: 'cultural',  label: 'Cultural',   filterLabel: 'Culturales',  dot: 'bg-yellow-500',  pill: 'bg-yellow-50 text-yellow-800' },
    { value: 'reunion',   label: 'Reunión',    filterLabel: 'Reuniones',   dot: 'bg-neutral-500', pill: 'bg-neutral-100 text-neutral-800' },
    { value: 'festivo',   label: 'Festivo',    filterLabel: 'Festivos',    dot: 'bg-red-600',     pill: 'bg-red-50 text-red-800' },
    { value: 'otro',      label: 'Otro',       filterLabel: 'Otros',       dot: 'bg-violet-600',  pill: 'bg-violet-50 text-violet-800' },
];

export const eventCategory = (value) =>
    eventCategories.find((c) => c.value === value) || eventCategories.at(-1);

export const MONTHS = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const timeOf = (d) => d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });

/** "7:30 a. m. a 9:00 a. m.", "Todo el día", "Todo el día, hasta el 5 de junio"… */
export function eventSchedule({ startDate, endDate, isAllDay }) {
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : start;
    const sameDay = start.toDateString() === end.toDateString();
    const until = sameDay
        ? ''
        : `, hasta el ${end.toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })}`;

    if (isAllDay) return `Todo el día${until}`;
    if (sameDay && end > start) return `${timeOf(start)} a ${timeOf(end)}`;
    return `${timeOf(start)}${until}`;
}
