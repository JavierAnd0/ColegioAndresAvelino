'use client';
import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ActivityCard from '@/components/molecules/ActivityCard';
import { LAST_LIST_KEY } from '@/components/molecules/BackToActivities';
import { activityTypeLabels, gradeLabel } from '@/lib/activityLabels';
import { pageItems } from '@/lib/pagination';
import { LuSearch, LuBookOpen, LuChevronLeft, LuChevronRight, LuCloudOff, LuX } from 'react-icons/lu';

const SEARCH_DELAY = 400;

function listHref({ grade = '', type = '', search = '', page = 1 }) {
    const params = new URLSearchParams();
    if (grade !== '') params.set('grado', grade);
    if (type) params.set('tipo', type);
    if (search) params.set('q', search);
    if (page > 1) params.set('pagina', String(page));
    const qs = params.toString();
    return qs ? `/actividades?${qs}` : '/actividades';
}

export default function ActivityList({
    activities = [],
    loadError = false,
    filtersError = false,
    total = 0,
    page = 1,
    pages = 1,
    grades = [],
    types = [],
    grade = '',
    type = '',
    search = '',
}) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [searchInput, setSearchInput] = useState(search);
    const searchTimer = useRef(null);

    // Si la búsqueda cambia desde la URL (atrás/adelante), el campo la refleja
    useEffect(() => { setSearchInput(search); }, [search]);
    useEffect(() => () => clearTimeout(searchTimer.current), []);

    // Recuerda el listado actual para que "Volver" desde una actividad regrese aquí
    useEffect(() => {
        try {
            sessionStorage.setItem(LAST_LIST_KEY, listHref({ grade, type, search, page }));
        } catch { /* sin sessionStorage */ }
    }, [grade, type, search, page]);

    const current = { grade, type, search, page };
    const go = (changes, { replace = false, scroll = false } = {}) => {
        const href = listHref({ ...current, page: 1, ...changes });
        startTransition(() => (replace ? router.replace(href, { scroll }) : router.push(href, { scroll })));
    };

    // Busca al dejar de escribir; reemplaza la entrada del historial para no llenarlo de letras
    const onSearchChange = (e) => {
        const value = e.target.value;
        setSearchInput(value);
        clearTimeout(searchTimer.current);
        searchTimer.current = setTimeout(() => go({ search: value.trim() }, { replace: true }), SEARCH_DELAY);
    };
    const onSearchSubmit = (e) => {
        e.preventDefault();
        clearTimeout(searchTimer.current);
        go({ search: searchInput.trim() });
    };
    const clearSearch = () => {
        clearTimeout(searchTimer.current);
        setSearchInput('');
        go({ search: '' });
    };

    // Las páginas son enlaces reales; con clic normal se navega en transición y se vuelve arriba
    const onPageClick = (p) => (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        startTransition(() => router.push(listHref({ ...current, page: p }), { scroll: true }));
    };

    const hasFilters = grade !== '' || type || search;
    // Una URL vieja puede pedir una página que ya no existe
    const pastEnd = total > 0 && page > pages;
    const selectClass = `w-full px-3 py-2.5 rounded-xl border border-neutral-300 text-sm text-neutral-800 bg-white
        focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-600 cursor-pointer`;

    return (
        <>
            {/* ── Hero ── */}
            <section className="relative bg-neutral-950 overflow-hidden py-24">
                <div className="absolute inset-0 dot-pattern opacity-10 pointer-events-none" />
                <div className="absolute -top-32 -right-32 w-96 h-96 bg-brand-900 opacity-20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-yellow-900 opacity-10 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-6xl mx-auto px-4 relative z-10">
                    <span className="text-xs font-mono font-bold text-brand-400 uppercase tracking-widest block mb-4">
                        Recursos educativos
                    </span>
                    <h1 className="font-display text-5xl md:text-6xl font-black text-white mb-5">
                        Actividades <span className="gradient-text">educativas</span>
                    </h1>
                    <p className="text-neutral-400 text-lg max-w-xl">
                        Cuentos, juegos, materiales para colorear y mucho más. Recursos diseñados para aprender de forma divertida.
                    </p>
                </div>

                <div className="absolute bottom-0 left-0 right-0 pointer-events-none leading-[0]">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 60" className="w-full fill-white">
                        <path d="M0,60 L0,30 C360,0 720,60 1080,30 C1260,15 1380,30 1440,20 L1440,60 Z" />
                    </svg>
                </div>
            </section>

            {/* ── Filtros y contenido ── */}
            <section className="py-12">
                <div className="max-w-6xl mx-auto px-4">

                    {/* Filtros */}
                    <div className="grid grid-cols-2 sm:grid-cols-[minmax(0,11rem)_minmax(0,11rem)_minmax(0,20rem)] gap-3 mb-4 items-end">
                        <div>
                            <label htmlFor="filtro-grado" className="block text-sm font-medium text-neutral-700 mb-1.5">Grado</label>
                            <select id="filtro-grado" value={grade} onChange={(e) => go({ grade: e.target.value })} className={selectClass}>
                                <option value="">Todos</option>
                                {grades.map((g) => (
                                    <option key={g} value={String(g)}>{gradeLabel(g)}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="filtro-tipo" className="block text-sm font-medium text-neutral-700 mb-1.5">Tipo</label>
                            <select id="filtro-tipo" value={type} onChange={(e) => go({ type: e.target.value })} className={selectClass}>
                                <option value="">Todos</option>
                                {types.map((t) => (
                                    <option key={t} value={t}>{activityTypeLabels[t] || t}</option>
                                ))}
                            </select>
                        </div>

                        <form role="search" onSubmit={onSearchSubmit} className="col-span-2 sm:col-span-1">
                            <label htmlFor="filtro-busqueda" className="block text-sm font-medium text-neutral-700 mb-1.5">Buscar</label>
                            <div className="relative">
                                <LuSearch aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                                <input
                                    id="filtro-busqueda"
                                    type="search"
                                    value={searchInput}
                                    onChange={onSearchChange}
                                    placeholder="Título o tema"
                                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-neutral-300 text-sm
                                        focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-600
                                        placeholder:text-neutral-500 [&::-webkit-search-cancel-button]:hidden"
                                />
                                {searchInput && (
                                    <button type="button" onClick={clearSearch} aria-label="Borrar búsqueda"
                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 cursor-pointer">
                                        <LuX aria-hidden="true" className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>

                    {filtersError && !loadError && (
                        <p role="status" className="mb-4 text-sm text-neutral-600">
                            No se pudieron cargar los grados y tipos para filtrar.{' '}
                            <button type="button" onClick={() => startTransition(() => router.refresh())}
                                className="font-semibold text-brand-700 underline underline-offset-2 cursor-pointer">
                                Reintentar
                            </button>
                        </p>
                    )}

                    {!loadError && (
                        <p aria-live="polite" className="mb-6 text-sm text-neutral-600">
                            {total} {total === 1 ? 'actividad' : 'actividades'}
                            {hasFilters && (
                                <>
                                    {' · '}
                                    <Link href="/actividades" onClick={() => setSearchInput('')}
                                        className="font-semibold text-brand-700 underline underline-offset-2">
                                        Quitar filtros
                                    </Link>
                                </>
                            )}
                        </p>
                    )}

                    {/* Contenido */}
                    <div aria-busy={isPending} className={`transition-opacity ${isPending ? 'opacity-50' : ''}`}>
                        {loadError ? (
                            <div role="alert" className="text-center py-24 flex flex-col items-center gap-4">
                                <LuCloudOff aria-hidden="true" className="h-10 w-10 text-neutral-400" />
                                <div>
                                    <p className="font-display font-bold text-neutral-900 text-lg">No pudimos cargar las actividades</p>
                                    <p className="text-neutral-600 text-sm mt-1">El servidor no respondió. Revisa tu conexión e inténtalo de nuevo.</p>
                                </div>
                                <button type="button" onClick={() => startTransition(() => router.refresh())} disabled={isPending}
                                    className="px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold hover:bg-brand-800 transition-colors cursor-pointer disabled:opacity-60">
                                    {isPending ? 'Reintentando…' : 'Reintentar'}
                                </button>
                            </div>
                        ) : activities.length === 0 ? (
                            <div className="text-center py-24 flex flex-col items-center gap-4">
                                <LuBookOpen aria-hidden="true" className="h-10 w-10 text-neutral-400" />
                                <div>
                                    <p className="font-display font-bold text-neutral-900 text-lg">
                                        {pastEnd ? 'Esta página ya no tiene actividades'
                                            : hasFilters ? 'Ninguna actividad coincide con estos filtros' : 'Todavía no hay actividades'}
                                    </p>
                                    <p className="text-neutral-600 text-sm mt-1">
                                        {pastEnd ? `Hay ${total} en total, repartidas en ${pages} ${pages === 1 ? 'página' : 'páginas'}.`
                                            : hasFilters ? 'Prueba con otro grado, tipo o palabra.' : 'Vuelve pronto: se publican cada semana.'}
                                    </p>
                                </div>
                                {pastEnd && (
                                    <Link href={listHref({ ...current, page: 1 })}
                                        className="text-sm font-semibold text-brand-700 underline underline-offset-2">
                                        Ir a la primera página
                                    </Link>
                                )}
                                {hasFilters && !pastEnd && (
                                    <Link href="/actividades" onClick={() => setSearchInput('')}
                                        className="text-sm font-semibold text-brand-700 underline underline-offset-2">
                                        Quitar filtros
                                    </Link>
                                )}
                            </div>
                        ) : (
                            <>
                                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                    {activities.map((activity) => (
                                        <li key={activity._id}>
                                            <ActivityCard activity={activity} />
                                        </li>
                                    ))}
                                </ul>

                                {pages > 1 && (
                                    <nav aria-label="Paginación" className="flex items-center justify-center gap-2 mt-12">
                                        {page > 1 ? (
                                            <Link href={listHref({ ...current, page: page - 1 })} onClick={onPageClick(page - 1)}
                                                aria-label="Página anterior"
                                                className="h-10 w-10 rounded-xl bg-white border border-neutral-200 flex items-center justify-center text-neutral-600 hover:border-brand-600 hover:text-brand-700 transition-colors">
                                                <LuChevronLeft aria-hidden="true" className="w-4 h-4" />
                                            </Link>
                                        ) : (
                                            <span aria-hidden="true" className="h-10 w-10 rounded-xl border border-neutral-200 flex items-center justify-center text-neutral-300">
                                                <LuChevronLeft className="w-4 h-4" />
                                            </span>
                                        )}
                                        <ol className="flex items-center gap-1">
                                            {pageItems(page, pages).map((p) => (typeof p === 'string' ? (
                                                <li key={p} aria-hidden="true" className="w-6 text-center text-neutral-500">…</li>
                                            ) : (
                                                <li key={p}>
                                                    <Link href={listHref({ ...current, page: p })} onClick={onPageClick(p)}
                                                        aria-label={`Página ${p}`}
                                                        aria-current={p === page ? 'page' : undefined}
                                                        className={`h-10 min-w-10 px-2 rounded-xl text-sm font-semibold tabular-nums flex items-center justify-center transition-colors
                                                            ${p === page
                                                                ? 'bg-neutral-900 text-white border border-neutral-900'
                                                                : 'bg-white border border-neutral-200 text-neutral-600 hover:border-brand-600 hover:text-brand-700'}`}>
                                                        {p}
                                                    </Link>
                                                </li>
                                            )))}
                                        </ol>
                                        {page < pages ? (
                                            <Link href={listHref({ ...current, page: page + 1 })} onClick={onPageClick(page + 1)}
                                                aria-label="Página siguiente"
                                                className="h-10 w-10 rounded-xl bg-white border border-neutral-200 flex items-center justify-center text-neutral-600 hover:border-brand-600 hover:text-brand-700 transition-colors">
                                                <LuChevronRight aria-hidden="true" className="w-4 h-4" />
                                            </Link>
                                        ) : (
                                            <span aria-hidden="true" className="h-10 w-10 rounded-xl border border-neutral-200 flex items-center justify-center text-neutral-300">
                                                <LuChevronRight className="w-4 h-4" />
                                            </span>
                                        )}
                                    </nav>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </section>
        </>
    );
}
