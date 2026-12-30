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
import { fieldClass, linkClass } from '@/lib/publicStyles';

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
            <PageHero title="Cuadro de honor" subtitle="Los tres primeros puestos de cada grado." />

            {/* top-16: queda justo debajo del menú fijo. En el teléfono no se fija: ocupa dos filas. */}
            <div className="sm:sticky top-16 z-30 bg-white border-b border-neutral-300">
                <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-x-10 gap-y-3">
                    <JornadaToggle value={jornada} onChange={setJornada} />

                    {periods.length > 0 && (
                        <label className="flex items-center gap-3 text-neutral-700 min-w-0">
                            Periodo
                            <select value={periodId} onChange={(e) => setPeriodId(e.target.value)}
                                className={`min-w-0 font-semibold cursor-pointer ${fieldClass}`}>
                                {periods.map((p) => (
                                    <option key={p._id} value={p._id}>
                                        {p.name} de {p.year}{p.isActive ? ' (actual)' : ''}
                                    </option>
                                ))}
                            </select>
                        </label>
                    )}
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 py-10 md:py-16 min-h-[50vh]">
                {loadError ? (
                    <LoadError title="No pudimos cargar el cuadro de honor" onRetry={() => setReloadKey((k) => k + 1)} />
                ) : !loading && visible.length === 0 ? (
                    <div className="py-4">
                        <p className="text-xl font-bold text-neutral-900">
                            {periods.length === 0
                                ? 'Todavía no hay periodos registrados'
                                : entries.length > 0
                                    ? 'Esta jornada no tiene estudiantes registrados en este periodo'
                                    : 'Todavía no hay estudiantes registrados en este periodo'}
                        </p>
                        {entries.length > 0 && (
                            <button type="button" onClick={() => setJornada(otherJornada)} className={`mt-3 min-h-11 ${linkClass}`}>
                                Ver la jornada de la {otherLabel}
                            </button>
                        )}
                    </div>
                ) : (
                    <HonorBoard entries={visible} loading={loading} />
                )}
            </div>
        </MainLayout>
    );
}
