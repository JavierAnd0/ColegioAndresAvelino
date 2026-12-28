'use client';
import { useEffect, useRef } from 'react';
import EventCard from '@/components/molecules/EventCard';
import { LuX } from 'react-icons/lu';

export default function EventDetailPanel({ date, events = [], onClose }) {
    const ref = useRef(null);
    const dayKey = date?.toDateString();

    // El panel se abre debajo del calendario: se acerca a la vista si quedó fuera
    // biome-ignore lint/correctness/useExhaustiveDependencies: dayKey vuelve a acercar el panel al elegir otro día
    useEffect(() => {
        ref.current?.scrollIntoView({ block: 'nearest' });
    }, [dayKey]);

    if (!date) return null;

    const formatted = date.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });

    return (
        <section ref={ref} aria-live="polite" className="scroll-mt-20 scroll-mb-4 bg-neutral-50 border border-neutral-200 rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3 mb-4">
                <h3 className="font-display font-semibold text-neutral-900 text-lg first-letter:uppercase">{formatted}</h3>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Cerrar los eventos del día"
                    className="p-2.5 -m-1 rounded-lg text-neutral-600 hover:bg-neutral-200 hover:text-neutral-900 transition-colors cursor-pointer"
                >
                    <LuX aria-hidden="true" className="w-5 h-5" />
                </button>
            </div>

            {events.length === 0 ? (
                <p className="text-neutral-600">No hay eventos programados para este día.</p>
            ) : (
                <div className="flex flex-col gap-3">
                    {events.map((event) => <EventCard key={event._id} event={event} />)}
                </div>
            )}
        </section>
    );
}
