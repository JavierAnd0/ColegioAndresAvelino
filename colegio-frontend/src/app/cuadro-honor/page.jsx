'use client';
import * as Sentry from '@sentry/nextjs';
import { useState, useEffect } from 'react';
import MainLayout from '@/components/templates/MainLayout';
import PageHero from '@/components/molecules/PageHero';
import JornadaToggle from '@/components/molecules/JornadaToggle';
import LoadError from '@/components/molecules/LoadError';
import HonorBoard from '@/components/organisms/HonorBoard';
import { honorService } from '@/services/honorService';
import { periodService } from '@/services/periodService';
import { LuTrophy, LuChevronDown } from 'react-icons/lu';

export default function CuadroHonorPage() {
    const [periods, setPeriods] = useState([]);
    const [periodId, setPeriodId] = useState('');
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const [jornada, setJornada] = useState('manana');

    // Periodos: al entrar y al reintentar si no llegaron
    // biome-ignore lint/correctness/useExhaustiveDependencies: reloadKey vuelve a pedir los datos al pulsar Reintentar
    useEffect(() => {
        if (periods.length > 0) return;
        let current = true;
        setLoading(true);
        setLoadError(false);
        periodService.getAll()
            .then((res) => {
                if (!current) return;
                const list = res.data || [];
                setPeriods(list);
                const active = list.find((p) => p.isActive) || list[0];
                if (active) setPeriodId(active._id);
                else setLoading(false);
            })
            .catch((error) => {
                Sentry.captureException(error);
                if (current) { setLoadError(true); setLoading(false); }
            });
        return () => { current = false; };
    }, [reloadKey]);

    // biome-ignore lint/correctness/useExhaustiveDependencies: reloadKey vuelve a pedir los datos al pulsar Reintentar
    useEffect(() => {
        if (!periodId) return;
        // Si se elige otro periodo antes de que llegue la respuesta, la anterior se descarta
        let current = true;
        setLoading(true);
        setLoadError(false);
        honorService.getBoard(periodId)
            .then((res) => { if (current) setEntries(res.data || []); })
            .catch((error) => {
                Sentry.captureException(error);
                if (current) { setEntries([]); setLoadError(true); }
            })
            .finally(() => { if (current) setLoading(false); });
        return () => { current = false; };
    }, [periodId, reloadKey]);

    const visible = entries.filter((e) => e.jornada === jornada);
    const otherJornada = jornada === 'manana' ? 'tarde' : 'manana';
    const otherLabel = otherJornada === 'manana' ? 'mañana' : 'tarde';

    return (
        <MainLayout>
            <PageHero
                title="Cuadro de"
                accent="honor"
                accentClassName="text-yellow-400"
                subtitle="Celebramos el esfuerzo y los logros de nuestros mejores estudiantes."
            />

            {/* top-16: queda justo debajo del menú fijo. En el teléfono no se fija: ocupa dos filas. */}
            <div className="sm:sticky top-16 z-30 bg-white border-b border-neutral-200">
                <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <JornadaToggle value={jornada} onChange={setJornada} />

                    {periods.length > 0 && (
                        <div className="relative self-start sm:self-auto">
                            <select
                                aria-label="Periodo"
                                value={periodId}
                                onChange={(e) => setPeriodId(e.target.value)}
                                className="appearance-none pl-4 pr-10 py-2.5 rounded-xl bg-white border border-neutral-300 text-sm font-semibold text-neutral-900
                                    cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-600"
                            >
                                {periods.map((p) => (
                                    <option key={p._id} value={p._id}>
                                        {p.name} de {p.year}{p.isActive ? ' (actual)' : ''}
                                    </option>
                                ))}
                            </select>
                            <LuChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-600" />
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-neutral-950 min-h-[60vh]">
                <div className="max-w-6xl mx-auto px-4 py-16">
                    {loadError ? (
                        <LoadError dark title="No pudimos cargar el cuadro de honor" onRetry={() => setReloadKey((k) => k + 1)} />
                    ) : !loading && visible.length === 0 ? (
                        <div className="text-center py-20 flex flex-col items-center gap-4">
                            <LuTrophy aria-hidden="true" className="w-10 h-10 text-neutral-500" />
                            <p className="font-display font-bold text-white text-lg">
                                {periods.length === 0
                                    ? 'Todavía no hay periodos registrados'
                                    : entries.length > 0
                                        ? 'Esta jornada no tiene estudiantes registrados en este periodo'
                                        : 'Todavía no hay estudiantes registrados en este periodo'}
                            </p>
                            {entries.length > 0 && (
                                <button type="button" onClick={() => setJornada(otherJornada)}
                                    className="text-sm font-semibold text-brand-300 underline underline-offset-2 cursor-pointer">
                                    Ver la jornada {otherLabel}
                                </button>
                            )}
                        </div>
                    ) : (
                        <HonorBoard entries={visible} loading={loading} />
                    )}
                </div>
            </div>
        </MainLayout>
    );
}
