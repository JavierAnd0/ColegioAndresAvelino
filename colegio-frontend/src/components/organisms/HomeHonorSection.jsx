'use client';
import { useState, useEffect, useMemo } from 'react';
import { honorService } from '@/services/honorService';
import { periodService } from '@/services/periodService';
import { tabClass } from '@/lib/publicStyles';
import HonorPlaces from '@/components/molecules/HonorPlaces';
import PageSection, { PageSectionError, PageSectionSkeleton } from '@/components/molecules/PageSection';

const JORNADAS = [
    { key: 'manana', label: 'Mañana' },
    { key: 'tarde', label: 'Tarde' },
];

export default function HomeHonorSection() {
    const [entries, setEntries] = useState([]);
    const [period, setPeriod] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const [chosenJornada, setChosenJornada] = useState(null);
    const [chosenGrade, setChosenGrade] = useState(null);

    // biome-ignore lint/correctness/useExhaustiveDependencies: reloadKey vuelve a pedir los datos al pulsar Reintentar
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setLoadError(false);
            try {
                const active = (await periodService.getActive()).data;
                setPeriod(active);
                setEntries(active ? (await honorService.getBoard(active._id)).data || [] : []);
            } catch {
                setEntries([]);
                setLoadError(true);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [reloadKey]);

    // Solo las jornadas y los grados que tienen estudiantes
    const jornadas = useMemo(() => JORNADAS.filter(j => entries.some(e => e.jornada === j.key)), [entries]);
    const jornada = jornadas.some(j => j.key === chosenJornada) ? chosenJornada : jornadas[0]?.key;

    const grades = useMemo(() => {
        const map = new Map();
        for (const e of entries.filter(e => e.jornada === jornada)) {
            const id = e.grade?._id || 'sin-grado';
            if (!map.has(id)) map.set(id, { id, name: e.grade?.name || 'Sin grado', order: e.grade?.order ?? 99, places: {} });
            map.get(id).places[e.position] = e;
        }
        return [...map.values()].sort((a, b) => a.order - b.order);
    }, [entries, jornada]);
    const grade = grades.find(g => g.id === chosenGrade) || grades[0];

    if (!loading && !loadError && !grade) return null;

    return (
        <PageSection
            tint
            title="Cuadro de honor"
            note={period ? `${period.name}${period.year ? ` de ${period.year}` : ''}` : null}
            href="/cuadro-honor"
            linkText="Ver todos los grados"
        >
            {loading ? (
                <PageSectionSkeleton />
            ) : loadError ? (
                <PageSectionError message="No pudimos cargar el cuadro de honor." onRetry={() => setReloadKey(k => k + 1)} />
            ) : (
                <>
                    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 border-b border-neutral-300">
                        {/* biome-ignore lint/a11y/useSemanticElements: son filtros, no campos de un formulario */}
                        <div role="group" aria-label="Grado" className="flex flex-wrap gap-x-6">
                            {grades.map(g => (
                                <button key={g.id} type="button" aria-pressed={g.id === grade.id} onClick={() => setChosenGrade(g.id)} className={tabClass(g.id === grade.id)}>
                                    {g.name}
                                </button>
                            ))}
                        </div>
                        {jornadas.length > 1 && (
                            <label className="flex items-center gap-2 pb-2 text-neutral-700">
                                Jornada
                                <select
                                    value={jornada}
                                    onChange={e => setChosenJornada(e.target.value)}
                                    className="min-h-11 px-3 bg-white border border-neutral-400 font-semibold text-brand-900 cursor-pointer"
                                >
                                    {jornadas.map(j => <option key={j.key} value={j.key}>{j.label}</option>)}
                                </select>
                            </label>
                        )}
                    </div>
                    <div aria-live="polite" className="mt-7">
                        <HonorPlaces places={grade.places} />
                    </div>
                </>
            )}
        </PageSection>
    );
}
