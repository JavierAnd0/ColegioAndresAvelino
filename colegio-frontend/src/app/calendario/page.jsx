'use client';
import * as Sentry from '@sentry/nextjs';
import { useState, useEffect } from 'react';
import MainLayout from '@/components/templates/MainLayout';
import PageHero from '@/components/molecules/PageHero';
import EventCalendar from '@/components/organisms/EventCalendar';
import { eventService } from '@/services/eventService';

export default function CalendarioPage() {
    // El mes se fija en el navegador: el HTML se genera al publicar el sitio y
    // traería el mes de ese día, no el de hoy.
    const [period, setPeriod] = useState(null); // { year, month } con month de 0 a 11
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        const now = new Date();
        setPeriod({ year: now.getFullYear(), month: now.getMonth() });
    }, []);

    // biome-ignore lint/correctness/useExhaustiveDependencies: reloadKey vuelve a pedir los eventos al pulsar Reintentar
    useEffect(() => {
        if (!period) return;
        // Si se cambia de mes antes de que llegue la respuesta, la anterior se descarta
        let current = true;
        setLoading(true);
        setLoadError(false);
        setEvents([]);
        eventService.getByMonth(period.year, period.month + 1)
            .then((res) => { if (current) setEvents(res.data || []); })
            .catch((error) => {
                Sentry.captureException(error);
                if (current) setLoadError(true);
            })
            .finally(() => { if (current) setLoading(false); });
        return () => { current = false; };
    }, [period, reloadKey]);

    return (
        <MainLayout>
            <PageHero
                title="Calendario de"
                accent="eventos"
                subtitle="Consulta los eventos, reuniones y actividades programados por la institución."
            />
            {period ? (
                <EventCalendar
                    events={events}
                    month={period.month}
                    year={period.year}
                    loading={loading}
                    loadError={loadError}
                    onRetry={() => setReloadKey((k) => k + 1)}
                    onMonthChange={(year, month) => setPeriod({ year, month })}
                />
            ) : (
                <div className="min-h-[60rem]" />
            )}
        </MainLayout>
    );
}
