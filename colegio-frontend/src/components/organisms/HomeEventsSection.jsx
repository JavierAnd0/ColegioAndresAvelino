'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import HomeSection, { HomeSectionError, HomeSectionSkeleton } from '@/components/molecules/HomeSection';
import { eventSchedule } from '@/lib/events';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const MAX_EVENTS = 5;

function EventRow({ event }) {
    const start = new Date(event.startDate);
    const details = [eventSchedule(event), event.location].filter(Boolean).join(' · ');

    return (
        <li className="border-t border-neutral-300 last:border-b">
            <Link href="/calendario" className="group grid grid-cols-[4.5rem_1fr] sm:grid-cols-[7rem_1fr] gap-x-4 py-5">
                <time dateTime={start.toISOString()} className="text-brand-800 leading-none">
                    <span className="block text-4xl sm:text-5xl font-bold tracking-tight tabular-nums">{start.getDate()}</span>
                    <span className="mt-1.5 block text-sm sm:text-base font-semibold">
                        {start.toLocaleDateString('es-CO', { month: 'long' })}
                    </span>
                </time>
                <div className="min-w-0">
                    <h3 className="text-lg sm:text-xl font-bold leading-snug text-neutral-900 break-words group-hover:underline underline-offset-4 decoration-2">
                        {event.title}
                    </h3>
                    <p className="mt-1 text-neutral-700 first-letter:uppercase">
                        {start.toLocaleDateString('es-CO', { weekday: 'long' })}, {details.charAt(0).toLowerCase() + details.slice(1)}
                    </p>
                </div>
            </Link>
        </li>
    );
}

export default function HomeEventsSection() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    // biome-ignore lint/correctness/useExhaustiveDependencies: reloadKey vuelve a pedir los eventos al pulsar Reintentar
    useEffect(() => {
        setLoading(true);
        setLoadError(false);
        fetch(`${API_URL}/events/upcoming`)
            .then(r => r.ok ? r.json() : Promise.reject())
            .then(data => {
                // Si no hay próximos, la API devuelve los más recientes: aquí solo van los que no han terminado
                const now = new Date();
                setEvents((data.data || []).filter(e => new Date(e.endDate || e.startDate) >= now).slice(0, MAX_EVENTS));
            })
            .catch(() => { setEvents([]); setLoadError(true); })
            .finally(() => setLoading(false));
    }, [reloadKey]);

    if (!loading && !loadError && events.length === 0) return null;

    return (
        <HomeSection title="Próximos eventos" href="/calendario" linkText="Ver el calendario">
            {loading ? (
                <HomeSectionSkeleton />
            ) : loadError ? (
                <HomeSectionError message="No pudimos cargar los próximos eventos." onRetry={() => setReloadKey(k => k + 1)} />
            ) : (
                <ul>{events.map(event => <EventRow key={event._id} event={event} />)}</ul>
            )}
        </HomeSection>
    );
}
