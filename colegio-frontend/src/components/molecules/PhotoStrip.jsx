'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { photoSources } from '@/lib/photoSources';

/**
 * Fila de fotos que se desliza a mano: sin cambio automático y sin velos sobre la imagen.
 * Con una sola foto ocupa todo el ancho; con varias, la siguiente se asoma.
 * `whole`: muestra cada imagen completa, en su proporción (carteles con texto).
 */
export default function PhotoStrip({ photos, label, heightClass, renderCaption, whole = false, priority = false }) {
    const trackRef = useRef(null);
    const [edges, setEdges] = useState({ start: true, end: true });

    const updateEdges = useCallback(() => {
        const el = trackRef.current;
        if (!el) return;
        setEdges({
            start: el.scrollLeft <= 4,
            end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
        });
    }, []);

    useEffect(() => {
        const el = trackRef.current;
        if (!el) return;
        updateEdges();
        const observer = new ResizeObserver(updateEdges);
        observer.observe(el);
        return () => observer.disconnect();
    }, [updateEdges]);

    const move = (direction) => {
        const el = trackRef.current;
        const step = el.firstElementChild?.getBoundingClientRect().width || el.clientWidth;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.scrollBy({ left: direction * step, behavior: reduced ? 'auto' : 'smooth' });
    };

    const single = photos.length === 1;
    const canMove = !edges.start || !edges.end;

    return (
        <div className="relative">
            <ul
                ref={trackRef}
                onScroll={updateEdges}
                aria-label={label}
                className={`flex ${whole ? 'gap-4' : 'gap-1'} overflow-x-auto snap-x snap-mandatory [scrollbar-width:none]`}
            >
                {photos.map((photo, i) => (
                    <li
                        key={photo._id}
                        className={`snap-start flex-shrink-0 ${whole ? 'max-w-full' : single ? 'w-full' : 'w-[88%] md:w-[72%]'}`}
                    >
                        <img
                            {...photoSources(photo.image.url, [640, 960, 1280, 1920])}
                            sizes={whole ? '(min-width: 640px) 552px, 100vw' : single ? '100vw' : '(min-width: 768px) 72vw, 88vw'}
                            alt={photo.title || `${whole ? 'Cartel' : 'Foto del colegio'} ${i + 1} de ${photos.length}`}
                            loading={priority && i === 0 ? 'eager' : 'lazy'}
                            fetchPriority={priority && i === 0 ? 'high' : undefined}
                            className={`block bg-neutral-100 ${heightClass} ${whole ? 'w-auto max-w-full object-contain border border-neutral-200' : 'w-full object-cover'}`}
                        />
                        {renderCaption?.(photo)}
                    </li>
                ))}
            </ul>

            {canMove && (
                <div className={whole ? 'mt-3 flex justify-end' : `absolute right-0 top-0 flex flex-col justify-end pointer-events-none ${heightClass}`}>
                    <div className={`flex pointer-events-auto ${whole ? 'border border-neutral-300' : 'self-end'}`}>
                        {[
                            { dir: -1, text: 'Foto anterior', Icon: LuChevronLeft, off: edges.start },
                            { dir: 1, text: 'Foto siguiente', Icon: LuChevronRight, off: edges.end },
                        ].map(({ dir, text, Icon, off }) => (
                            <button
                                key={dir}
                                type="button"
                                onClick={() => move(dir)}
                                disabled={off}
                                aria-label={text}
                                className="w-12 h-12 flex items-center justify-center bg-white text-brand-900 cursor-pointer
                                    hover:bg-yellow-400 disabled:text-neutral-400 disabled:hover:bg-white disabled:cursor-default
                                    focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand-900"
                            >
                                <Icon aria-hidden="true" className="w-5 h-5" />
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
