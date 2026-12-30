'use client';
import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ActivityRow from '@/components/molecules/ActivityRow';
import LoadError from '@/components/molecules/LoadError';
import PageHero from '@/components/molecules/PageHero';
import Pagination from '@/components/molecules/Pagination';
import { LAST_LIST_KEY } from '@/components/molecules/BackToActivities';
import { activityTypeLabels, gradeLabel } from '@/lib/activityLabels';
import { fieldClass, linkClass } from '@/lib/publicStyles';
import { LuX } from 'react-icons/lu';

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

    const retry = () => startTransition(() => router.refresh());
    const clearFilters = (
        <Link href="/actividades" onClick={() => setSearchInput('')} className={`inline-flex items-center min-h-11 ${linkClass}`}>
            Quitar filtros
        </Link>
    );

    return (
        <>
            <PageHero
                title="Actividades educativas"
                subtitle="Cuentos, lecturas, juegos y dibujos para colorear, por grado."
            />

            <div className="max-w-6xl mx-auto px-4 py-10 md:py-16 grid gap-8 lg:grid-cols-[17rem_1fr] lg:gap-16">
                {/* Filtros */}
                <div className="lg:sticky lg:top-24 lg:self-start">
                    <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
                        <div className="min-w-0">
                            <label htmlFor="filtro-grado" className="block font-semibold text-neutral-900 mb-1.5">Grado</label>
                            <select id="filtro-grado" value={grade} onChange={(e) => go({ grade: e.target.value })} className={`w-full cursor-pointer ${fieldClass}`}>
                                <option value="">Todos</option>
                                {grades.map((g) => (
                                    <option key={g} value={String(g)}>{gradeLabel(g)}</option>
                                ))}
                            </select>
                        </div>

                        <div className="min-w-0">
                            <label htmlFor="filtro-tipo" className="block font-semibold text-neutral-900 mb-1.5">Tipo</label>
                            <select id="filtro-tipo" value={type} onChange={(e) => go({ type: e.target.value })} className={`w-full cursor-pointer ${fieldClass}`}>
                                <option value="">Todos</option>
                                {types.map((t) => (
                                    <option key={t} value={t}>{activityTypeLabels[t] || t}</option>
                                ))}
                            </select>
                        </div>

                        <form role="search" onSubmit={onSearchSubmit} className="col-span-2 lg:col-span-1">
                            <label htmlFor="filtro-busqueda" className="block font-semibold text-neutral-900 mb-1.5">Buscar</label>
                            <div className="relative">
                                <input
                                    id="filtro-busqueda"
                                    type="search"
                                    value={searchInput}
                                    onChange={onSearchChange}
                                    placeholder="Título o tema"
                                    className={`w-full pr-11 [&::-webkit-search-cancel-button]:hidden ${fieldClass}`}
                                />
                                {searchInput && (
                                    <button type="button" onClick={clearSearch} aria-label="Borrar búsqueda"
                                        className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-neutral-700 hover:text-neutral-900 cursor-pointer">
                                        <LuX aria-hidden="true" className="h-5 w-5" />
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>

                    {filtersError && !loadError && (
                        <p role="status" className="mt-4 text-neutral-700">
                            No se pudieron cargar los grados y tipos para filtrar.{' '}
                            <button type="button" onClick={retry} className={linkClass}>Reintentar</button>
                        </p>
                    )}

                    {!loadError && (
                        <div className="mt-4 flex flex-wrap items-center gap-x-5 min-h-11 text-neutral-700">
                            <p aria-live="polite">{total} {total === 1 ? 'actividad' : 'actividades'}</p>
                            {hasFilters && clearFilters}
                        </div>
                    )}
                </div>

                {/* Listado */}
                <div aria-busy={isPending} className={`min-w-0 transition-opacity ${isPending ? 'opacity-50' : ''}`}>
                    {loadError ? (
                        <LoadError title="No pudimos cargar las actividades" onRetry={retry} retrying={isPending} />
                    ) : activities.length === 0 ? (
                        <div className="py-4">
                            <p className="text-xl font-bold text-neutral-900">
                                {pastEnd ? 'Esta página ya no tiene actividades'
                                    : hasFilters ? 'Ninguna actividad coincide con estos filtros' : 'Todavía no hay actividades'}
                            </p>
                            <p className="mt-1 text-neutral-700">
                                {pastEnd ? `Hay ${total} en total, repartidas en ${pages} ${pages === 1 ? 'página' : 'páginas'}.`
                                    : hasFilters ? 'Prueba con otro grado, tipo o palabra.' : 'Vuelve pronto: se publican cada semana.'}
                            </p>
                            {pastEnd && (
                                <Link href={listHref({ ...current, page: 1 })} className={`mt-3 inline-flex items-center min-h-11 ${linkClass}`}>
                                    Ir a la primera página
                                </Link>
                            )}
                        </div>
                    ) : (
                        <>
                            <ul>{activities.map((activity) => <ActivityRow key={activity._id} activity={activity} />)}</ul>
                            <Pagination page={page} pages={pages} hrefFor={(p) => listHref({ ...current, page: p })} onPageClick={onPageClick} />
                        </>
                    )}
                </div>
            </div>
        </>
    );
}
