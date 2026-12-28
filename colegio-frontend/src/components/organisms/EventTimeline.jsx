'use client';
import { useMemo } from 'react';
import EventCard from '@/components/molecules/EventCard';

export default function EventTimeline({ events = [] }) {
    const days = useMemo(() => {
        const groups = new Map();
        const sorted = [...events].sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
        for (const event of sorted) {
            const date = new Date(event.startDate);
            const key = date.toDateString();
            // Se guarda la fecha local del evento: volver a leerla desde un texto
            // "AAAA-MM-DD" la toma en UTC y en Colombia mostraba el día anterior.
            if (!groups.has(key)) groups.set(key, { date, events: [] });
            groups.get(key).events.push(event);
        }
        return [...groups.values()];
    }, [events]);

    return (
        <ol className="flex flex-col divide-y divide-neutral-200 border-t border-neutral-200">
            {days.map(({ date, events: dayEvents }) => (
                <li key={date.toDateString()} className="grid sm:grid-cols-[9rem_minmax(0,1fr)] gap-x-6 gap-y-3 py-6">
                    <h3 className="flex sm:flex-col items-baseline gap-x-2">
                        <span className="font-display text-3xl font-bold text-neutral-900 tabular-nums leading-none">{date.getDate()}</span>
                        <span className="text-sm text-neutral-600 first-letter:uppercase">
                            {date.toLocaleDateString('es-CO', { weekday: 'long' })}
                        </span>
                    </h3>
                    <div className="flex flex-col gap-3">
                        {dayEvents.map((event) => <EventCard key={event._id} event={event} />)}
                    </div>
                </li>
            ))}
        </ol>
    );
}
