'use client';
import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import LoadError from '@/components/molecules/LoadError';
import PageHero from '@/components/molecules/PageHero';
import Pagination from '@/components/molecules/Pagination';
import { LeadPost, PostRow } from '@/components/molecules/PostItems';
import { blogCategories } from '@/lib/blogCategories';
import { fieldClass, linkClass, tabClass } from '@/lib/publicStyles';
import { LuSearch, LuX } from 'react-icons/lu';

function listHref({ category = 'all', search = '', tag = '', page = 1 }) {
    const params = new URLSearchParams();
    if (category !== 'all') params.set('categoria', category);
    if (search) params.set('q', search);
    if (tag) params.set('etiqueta', tag);
    if (page > 1) params.set('pagina', String(page));
    const qs = params.toString();
    return qs ? `/blog?${qs}` : '/blog';
}

export default function BlogList({
    posts = [],
    loadError = false,
    total = 0,
    page = 1,
    pages = 1,
    activeCategory = 'all',
    search = '',
    tag = '',
}) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [searchInput, setSearchInput] = useState(search);

    // Si la búsqueda cambia desde la URL (atrás/adelante), el campo la refleja
    useEffect(() => { setSearchInput(search); }, [search]);

    const current = { category: activeCategory, search, tag, page };
    const go = (changes, { scroll = true } = {}) => {
        startTransition(() => router.push(listHref({ ...current, page: 1, ...changes }), { scroll }));
    };
    // Los filtros y páginas son enlaces reales; con clic normal se navega en transición
    const onLinkClick = (changes, opts) => (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        go(changes, opts);
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        go({ search: searchInput.trim() }, { scroll: false });
    };
    const clearSearch = () => {
        setSearchInput('');
        go({ search: '' }, { scroll: false });
    };
    const retry = () => startTransition(() => router.refresh());

    const isFiltered = !!search || !!tag || activeCategory !== 'all';
    // En la primera página sin filtros, la más reciente va con su foto grande
    const lead = !isFiltered && page === 1 ? posts[0] : null;
    const rows = lead ? posts.slice(1) : posts;

    return (
        <>
            <PageHero title="Blog institucional" subtitle="Noticias, logros y eventos de la sede Longas." />

            <div className="max-w-6xl mx-auto px-4 py-10 md:py-16 grid gap-8 lg:grid-cols-[17rem_1fr] lg:gap-16">
                <div className="lg:sticky lg:top-24 lg:self-start min-w-0">
                    <form onSubmit={handleSearchSubmit} role="search">
                        <label htmlFor="buscar-blog" className="block font-semibold text-neutral-900 mb-1.5">Buscar publicaciones</label>
                        <div className="flex">
                            <div className="relative flex-1 min-w-0">
                                <input
                                    id="buscar-blog"
                                    type="search"
                                    value={searchInput}
                                    onChange={(e) => setSearchInput(e.target.value)}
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
                            <button type="submit" aria-label="Buscar"
                                className="w-12 flex-shrink-0 flex items-center justify-center bg-brand-800 text-white hover:bg-brand-900 cursor-pointer
                                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-800">
                                <LuSearch aria-hidden="true" className="w-5 h-5" />
                            </button>
                        </div>
                    </form>

                    {/* Categorías: enlaces reales, el estado queda en la URL */}
                    <nav aria-label="Categorías" className="mt-5 flex flex-wrap gap-x-6 lg:flex-col lg:items-start">
                        {[{ value: 'all', label: 'Todas' }, ...blogCategories].map(({ value, label }) => (
                            <Link
                                key={value}
                                href={listHref({ ...current, category: value, page: 1 })}
                                onClick={onLinkClick({ category: value }, { scroll: false })}
                                aria-current={activeCategory === value ? 'page' : undefined}
                                className={`inline-flex items-center ${tabClass(activeCategory === value)}`}
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>
                </div>

                <div aria-busy={isPending} className={`min-w-0 transition-opacity ${isPending ? 'opacity-50' : ''}`}>
                    {!loadError && isFiltered && (
                        <div className="mb-4 flex flex-wrap items-center gap-x-5 text-neutral-800">
                            <p aria-live="polite">
                                {total} {total === 1 ? 'publicación' : 'publicaciones'}
                                {search && <> con «{search}»</>}
                                {tag && <> con la etiqueta «{tag}»</>}
                            </p>
                            <Link
                                href="/blog"
                                onClick={(e) => { setSearchInput(''); onLinkClick({ category: 'all', search: '', tag: '' }, { scroll: false })(e); }}
                                className={`inline-flex items-center min-h-11 ${linkClass}`}
                            >
                                Quitar filtros
                            </Link>
                        </div>
                    )}

                    {loadError ? (
                        <LoadError title="No pudimos cargar las publicaciones" onRetry={retry} retrying={isPending} />
                    ) : posts.length === 0 ? (
                        <div className="py-4">
                            <p className="text-xl font-bold text-neutral-900">
                                {isFiltered ? 'Ninguna publicación coincide con estos filtros' : total > 0 ? 'Esta página ya no tiene publicaciones' : 'Todavía no hay publicaciones'}
                            </p>
                            {isFiltered && <p className="mt-1 text-neutral-700">Prueba con otra categoría o palabra.</p>}
                            {!isFiltered && total > 0 && (
                                <Link href="/blog" className={`mt-3 inline-flex items-center min-h-11 ${linkClass}`}>Ir a la primera página</Link>
                            )}
                        </div>
                    ) : (
                        <>
                            {lead && <LeadPost post={lead} heading="h2" />}
                            {rows.length > 0 && (
                                <ul className={`border-b border-neutral-300 ${lead ? 'mt-9' : ''}`}>
                                    {rows.map((post) => <PostRow key={post._id} post={post} heading="h2" excerpt />)}
                                </ul>
                            )}
                            <Pagination page={page} pages={pages} hrefFor={(p) => listHref({ ...current, page: p })} onPageClick={(p) => onLinkClick({ page: p })} />
                        </>
                    )}
                </div>
            </div>
        </>
    );
}
