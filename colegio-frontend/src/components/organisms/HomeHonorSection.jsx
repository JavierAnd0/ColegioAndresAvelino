'use client';
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { honorService } from '@/services/honorService';
import { periodService } from '@/services/periodService';
import {
    LuSun, LuMoon, LuTrophy,
    LuUser, LuChevronLeft, LuChevronRight, LuPause, LuPlay,
} from 'react-icons/lu';

const POS = {
    1: {
        label: 'Primer Puesto', medal: '🥇',
        accent: '#fbbf24', // Premium gold
        bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.4)', text: '#fde68a',
        ring: 'rgba(251,191,36,0.5)', height: '260px',
    },
    2: {
        label: 'Segundo Puesto', medal: '🥈',
        accent: '#94a3b8', // Sleek silver
        bg: 'rgba(148,163,184,0.08)', border: 'rgba(148,163,184,0.4)', text: '#f1f5f9',
        ring: 'rgba(148,163,184,0.5)', height: '180px',
    },
    3: {
        label: 'Tercer Puesto', medal: '🥉',
        accent: '#c2410c', // Deep bronze
        bg: 'rgba(194,65,12,0.08)', border: 'rgba(194,65,12,0.4)', text: '#ffedd5',
        ring: 'rgba(194,65,12,0.5)', height: '130px',
    },
};

/* ── Tarjeta de estudiante ── */
function StudentCard({ entry, position }) {
    const cfg = POS[position];
    const [hovered, setHovered] = useState(false);

    // Dynamic scaling for podium effect on desktop
    const isFirst = position === 1;
    const baseScale = isFirst ? 'sm:scale-[1.15] z-20' : 'sm:scale-95 z-10';

    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className={`relative flex flex-col items-center gap-5 p-6 rounded-3xl overflow-hidden cursor-default w-full ${baseScale} transform-gpu`}
            style={{
                background: hovered ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${hovered ? cfg.border : 'rgba(255,255,255,0.08)'}`,
                transition: 'background-color 0.2s ease, border-color 0.2s ease',
            }}
        >
            {/* Position badge */}
            <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold z-10"
                style={{ background: cfg.bg, color: cfg.text, border: `1px solid ${cfg.border}` }}>
                <span className="text-sm">{cfg.medal}</span>
                {cfg.label}
            </div>

            {/* Photo */}
            <div className="relative z-10 mt-2">
                <div className={`${isFirst ? 'w-28 h-28' : 'w-24 h-24'} rounded-full overflow-hidden`}
                    style={{ boxShadow: `0 0 0 2px ${cfg.accent}80` }}>
                    {entry?.photo?.url ? (
                        <img src={entry.photo.url} alt={entry.studentName}
                            className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center"
                            style={{ background: `linear-gradient(135deg, ${cfg.accent}15, ${cfg.accent}05)` }}>
                            <LuUser className={`${isFirst ? 'w-12 h-12' : 'w-10 h-10'}`} style={{ color: `${cfg.accent}60` }} />
                        </div>
                    )}
                </div>
                <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold"
                    style={{ background: cfg.accent, borderColor: '#0a0f0a', color: '#000' }}>
                    {position}
                </div>
            </div>

            {/* Name */}
            <div className="text-center z-10 mt-2">
                {entry ? (
                    <>
                        <p className={`font-display font-bold text-white leading-tight ${isFirst ? 'text-lg' : 'text-base'}`}>
                            {entry.studentName}
                        </p>
                        {entry.grade?.name && (
                            <p className="text-xs mt-1 text-white/60">
                                {entry.grade.name}
                            </p>
                        )}
                    </>
                ) : (
                    <p className="text-xs text-white/50">Sin asignar</p>
                )}
            </div>
        </div>
    );
}

/* ── Skeleton ── */
function LoadingSkeleton() {
    return (
        <section className="relative py-24 overflow-hidden"
            style={{ background: 'linear-gradient(160deg, #070d07 0%, #0d180d 50%, #060c06 100%)' }}>
            <div className="max-w-5xl mx-auto px-4 text-center">
                <div className="h-12 w-64 rounded-2xl animate-pulse mx-auto mb-3"
                    style={{ background: 'rgba(255,255,255,0.06)' }} />
                <div className="h-4 w-36 rounded-full animate-pulse mx-auto mb-10"
                    style={{ background: 'rgba(255,255,255,0.06)' }} />
                <div className="flex justify-center gap-3 mb-10">
                    {[1, 2].map(i => (
                        <div key={i} className="h-10 w-36 rounded-xl animate-pulse"
                            style={{ background: 'rgba(255,255,255,0.06)' }} />
                    ))}
                </div>
                <div className="grid grid-cols-3 gap-5 max-w-3xl mx-auto">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="rounded-2xl p-5 animate-pulse flex flex-col items-center gap-4"
                            style={{ background: 'rgba(255,255,255,0.03)' }}>
                            <div className="h-5 w-20 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }} />
                            <div className="w-24 h-24 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }} />
                            <div className="h-4 w-24 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ── Componente principal ── */
export default function HomeHonorSection() {
    const [entries,     setEntries]     = useState([]);
    const [activePeriod, setActivePeriod] = useState(null);
    const [loading,     setLoading]     = useState(true);
    const [activeIndex, setActiveIndex] = useState(0);
    const [jornada,     setJornada]     = useState('manana');
    const [paused,      setPaused]      = useState(false);
    const [stopped,     setStopped]     = useState(false);
    const autoPlayRef = useRef(null);
    const [loadError, setLoadError] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    // biome-ignore lint/correctness/useExhaustiveDependencies: reloadKey vuelve a pedir los datos al pulsar Reintentar
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setLoadError(false);
            try {
                const periodData = await periodService.getActive();
                const period = periodData.data;
                setActivePeriod(period);
                if (period) {
                    const boardData = await honorService.getBoard(period._id);
                    setEntries(boardData.data || []);
                }
            } catch {
                setEntries([]);
                setLoadError(true);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [reloadKey]);

    const sortedGrades = useMemo(() => {
        const map = {};
        entries
            .filter(e => e.jornada === jornada)
            .forEach(e => {
                const id = e.grade?._id || e.grade;
                if (!map[id]) map[id] = { name: e.grade?.name || 'Sin grado', order: e.grade?.order ?? 99, entries: {} };
                map[id].entries[e.position] = e;
            });
        return Object.values(map).sort((a, b) => a.order - b.order);
    }, [entries, jornada]);

    useEffect(() => { setActiveIndex(0); }, [jornada]);

    useEffect(() => {
        if (sortedGrades.length <= 1 || paused || stopped) return;
        autoPlayRef.current = setInterval(() => {
            setActiveIndex(prev => (prev + 1) % sortedGrades.length);
        }, 5000);
        return () => clearInterval(autoPlayRef.current);
    }, [sortedGrades.length, paused, stopped]);

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setStopped(true);
    }, []);

    const goTo = useCallback((index) => {
        setActiveIndex(index);
        setPaused(true);
        setTimeout(() => setPaused(false), 8000);
    }, []);

    const prev = useCallback(() => goTo((activeIndex - 1 + sortedGrades.length) % sortedGrades.length), [activeIndex, sortedGrades.length, goTo]);
    const next = useCallback(() => goTo((activeIndex + 1) % sortedGrades.length), [activeIndex, sortedGrades.length, goTo]);

    if (loading) return <LoadingSkeleton />;

    const safeIndex   = sortedGrades.length > 0 ? Math.min(activeIndex, sortedGrades.length - 1) : 0;
    const activeGrade = sortedGrades[safeIndex];

    return (
        <section className="relative py-24 overflow-hidden"
            style={{ background: 'linear-gradient(160deg, #070d07 0%, #0e1a0e 55%, #060c06 100%)' }}>

            <div className="max-w-5xl mx-auto px-4 relative z-10">

                {/* Header */}
                <div className="text-center mb-10">
                    <h2 className="font-display font-bold text-white text-4xl md:text-5xl leading-tight">
                        Cuadro de honor
                    </h2>
                    {activePeriod?.name && (
                        <p className="mt-3 text-white/70">
                            {activePeriod.name}{activePeriod.year ? ` de ${activePeriod.year}` : ''}
                        </p>
                    )}
                </div>

                {/* Jornada toggle */}
                <div className="flex justify-center mb-10">
                    <div className="flex items-center gap-1 p-1 rounded-xl"
                        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                        {[
                            { key: 'manana', label: 'Jornada Mañana', Icon: LuSun },
                            { key: 'tarde',  label: 'Jornada Tarde',  Icon: LuMoon },
                        ].map(j => (
                            <button key={j.key} type="button" onClick={() => setJornada(j.key)}
                                aria-pressed={jornada === j.key}
                                className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors duration-200 cursor-pointer"
                                style={jornada === j.key
                                    ? {
                                        background: 'rgba(22,163,74,0.18)',
                                        color: '#86efac',
                                        border: '1px solid rgba(22,163,74,0.25)',
                                      }
                                    : { color: 'rgba(255,255,255,0.7)', border: '1px solid transparent' }}>
                                <j.Icon className="w-4 h-4" />
                                {j.label}
                            </button>
                        ))}
                    </div>
                </div>

                {loadError ? (
                    <div role="alert" className="text-center py-16">
                        <LuTrophy className="w-12 h-12 mx-auto mb-3" style={{ color: 'rgba(22,163,74,0.4)' }} />
                        <p className="text-sm text-white/80">No pudimos cargar el cuadro de honor.</p>
                        <button
                            type="button"
                            onClick={() => setReloadKey(k => k + 1)}
                            className="mt-3 text-sm font-semibold text-brand-300 underline underline-offset-2 cursor-pointer"
                        >
                            Reintentar
                        </button>
                    </div>
                ) : !activePeriod || sortedGrades.length === 0 ? (
                    <div className="text-center py-16">
                        <LuTrophy className="w-12 h-12 mx-auto mb-3" style={{ color: 'rgba(22,163,74,0.25)' }} />
                        <p className="text-sm text-white/70">
                            {!activePeriod ? 'No hay un periodo activo.' : 'No hay grados registrados para esta jornada.'}
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Grado activo + navegación */}
                        <div className="flex items-center justify-center gap-4 mb-8">
                            {sortedGrades.length > 1 && (
                                <button type="button" onClick={prev} aria-label="Grado anterior"
                                    className="w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-200 cursor-pointer hover:bg-white/10"
                                    style={{ border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.8)' }}>
                                    <LuChevronLeft className="w-4 h-4" />
                                </button>
                            )}
                            <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-2xl"
                                style={{ background: 'rgba(22,163,74,0.08)', border: '1px solid rgba(22,163,74,0.2)' }}>
                                <LuTrophy className="w-4 h-4 flex-shrink-0" style={{ color: '#facc15' }} />
                                <span className="font-display font-bold text-white text-sm">
                                    {activeGrade.name}
                                </span>
                                {sortedGrades.length > 1 && (
                                    <span className="text-xs ml-1 text-white/60">
                                        {safeIndex + 1}/{sortedGrades.length}
                                    </span>
                                )}
                            </div>
                            {sortedGrades.length > 1 && (
                                <button type="button" onClick={next} aria-label="Grado siguiente"
                                    className="w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-200 cursor-pointer hover:bg-white/10"
                                    style={{ border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.8)' }}>
                                    <LuChevronRight className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        {/* Cards de posiciones - Podium Layout */}
                        <div key={`${safeIndex}-${jornada}`}
                            className="flex flex-col sm:flex-row items-center sm:items-end justify-center gap-6 sm:gap-2 max-w-4xl mx-auto mt-8 sm:mt-16 sm:px-10">
                            {[2, 1, 3].map((pos) => (
                                <div key={pos} className={`w-full sm:w-1/3 flex flex-col items-center ${pos === 1 ? 'order-first sm:order-none' : ''}`}>
                                    {/* The Card */}
                                    <StudentCard
                                        entry={activeGrade.entries[pos]}
                                        position={pos}
                                    />
                                    {/* Desktop Podium Pedestal */}
                                    <div className="hidden sm:flex w-[85%] -mt-6 pt-6 flex-col items-center justify-center rounded-t-xl relative z-0"
                                         style={{ 
                                            height: POS[pos].height,
                                            background: `linear-gradient(180deg, ${POS[pos].bg} 0%, rgba(0,0,0,0) 100%)`,
                                            borderTop: `3px solid ${POS[pos].accent}`,
                                            borderLeft: `1px solid rgba(255,255,255,0.04)`,
                                            borderRight: `1px solid rgba(255,255,255,0.04)`,
                                        }}>
                                        {/* Huge Position Number */}
                                        <span aria-hidden="true" className="font-display font-bold text-[5rem] leading-none relative z-10"
                                              style={{ color: POS[pos].accent, opacity: pos === 1 ? 0.35 : 0.25 }}>
                                            {pos}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Progress dots */}
                        {sortedGrades.length > 1 && (
                            <div className="flex justify-center items-center gap-1.5 mt-8">
                                <button
                                    type="button"
                                    onClick={() => setStopped(s => !s)}
                                    aria-label={stopped ? 'Reanudar cambio automático de grado' : 'Pausar cambio automático de grado'}
                                    className="mr-2 w-7 h-7 rounded-full border border-white/15 hover:bg-white/10 flex items-center justify-center text-white/70 cursor-pointer"
                                >
                                    {stopped ? <LuPlay className="w-3.5 h-3.5" /> : <LuPause className="w-3.5 h-3.5" />}
                                </button>
                                {sortedGrades.map((g, i) => (
                                    <button key={i} type="button" onClick={() => goTo(i)}
                                        aria-label={`Ver ${g.name}`}
                                        aria-current={i === safeIndex ? 'true' : undefined}
                                        className="h-6 flex items-center justify-center cursor-pointer"
                                        style={{ width: i === safeIndex ? '28px' : '16px' }}>
                                        <span
                                            className="block h-1.5 rounded-full transition-colors duration-300"
                                            style={{
                                                width: i === safeIndex ? '24px' : '6px',
                                                background: i === safeIndex ? '#16a34a' : 'rgba(255,255,255,0.3)',
                                            }}
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {/* CTA */}
                <div className="text-center mt-12">
                    <Link href="/cuadro-honor"
                        className="inline-flex items-center px-6 py-3 rounded-xl font-semibold text-sm transition-colors duration-200
                            text-brand-300 border border-brand-500/30 bg-brand-500/10 hover:bg-brand-500/20 hover:border-brand-500/50">
                        Ver cuadro completo
                    </Link>
                </div>
            </div>
        </section>
    );
}
