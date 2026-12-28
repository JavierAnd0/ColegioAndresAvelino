'use client';
import { eventCategory } from '@/lib/events';

const MAX_VISIBLE = 3;

export default function CalendarDayCell({
    day,
    date,
    isCurrentMonth = true,
    isToday = false,
    isSelected = false,
    events = [],
    onClick,
}) {
    const size = 'min-h-16 sm:min-h-28 p-1.5 sm:p-2';

    // Los días de relleno no hacen nada: no son botones
    if (!isCurrentMonth) {
        return (
            <div aria-hidden="true" className={`${size} bg-neutral-50 border-b border-r border-neutral-200 text-sm text-neutral-400 tabular-nums`}>
                {day}
            </div>
        );
    }

    const extra = events.length - MAX_VISIBLE;
    const count = events.length === 0 ? 'sin eventos' : `${events.length} ${events.length === 1 ? 'evento' : 'eventos'}`;
    const label = `${date.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}, ${count}`;

    return (
        <button
            type="button"
            onClick={() => onClick?.(day)}
            aria-label={label}
            aria-pressed={isSelected}
            aria-current={isToday ? 'date' : undefined}
            className={`${size} min-w-0 flex flex-col items-start gap-1 text-left border-b border-r border-neutral-200
                transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700
                ${isSelected ? 'bg-brand-50 inset-ring-2 inset-ring-brand-700' : 'bg-white hover:bg-neutral-50'}`}
        >
            <span className={`text-sm font-semibold tabular-nums leading-6
                ${isToday ? 'bg-brand-700 text-white w-6 h-6 rounded-full text-center' : 'text-neutral-800'}`}>
                {day}
            </span>

            {/* Teléfono: un punto por evento. Pantallas grandes: el título. */}
            {events.length > 0 && (
                <span className="flex sm:hidden flex-wrap items-center gap-1 mt-auto">
                    {events.slice(0, MAX_VISIBLE).map((event) => (
                        <span key={event._id} className={`w-2 h-2 rounded-full ${eventCategory(event.category).dot}`} />
                    ))}
                    {extra > 0 && <span className="text-xs leading-none text-neutral-700">+{extra}</span>}
                </span>
            )}
            <span className="hidden sm:flex flex-col gap-1 w-full min-w-0">
                {events.slice(0, extra > 0 ? MAX_VISIBLE - 1 : MAX_VISIBLE).map((event) => (
                    <span key={event._id} title={event.title}
                        className={`block truncate rounded px-1.5 py-0.5 text-xs font-medium ${eventCategory(event.category).pill}`}>
                        {event.title}
                    </span>
                ))}
                {extra > 0 && <span className="px-1.5 text-xs font-medium text-neutral-700">{extra + 1} más</span>}
            </span>
        </button>
    );
}
