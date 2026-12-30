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
        <ol className="flex flex-col divide-y divide-neutral-300 border-y border-neutral-300">
            {days.map(({ date, events: dayEvents }) => (
                <li key={date.toDateString()} className="grid grid-cols-[5.5rem_minmax(0,1fr)] sm:grid-cols-[9rem_minmax(0,1fr)] gap-x-4 sm:gap-x-6 py-6">
                    <h3 className="text-brand-800 leading-none">
                        <span className="block text-4xl sm:text-5xl font-bold tracking-tight tabular-nums">{date.getDate()}</span>
                        <span className="mt-1.5 block text-sm sm:text-base font-semibold">
                            {date.toLocaleDateString('es-CO', { weekday: 'long' })}
                        </span>
                    </h3>
                    <div className="flex flex-col gap-6">
                        {dayEvents.map((event) => <EventCard key={event._id} event={event} />)}
                    </div>
                </li>
            ))}
        </ol>
    );
}
