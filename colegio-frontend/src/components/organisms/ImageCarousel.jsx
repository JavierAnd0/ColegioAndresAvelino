'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { carouselService } from '@/services/carouselService';
import { LuChevronLeft, LuChevronRight, LuPause, LuPlay } from 'react-icons/lu';

/* Onda de transición entre secciones; vive aquí para desaparecer con el carrusel */
function Wave({ fill }) {
    return (
        <div className="h-0 overflow-visible relative z-10 pointer-events-none">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 64" className={`w-full ${fill} -mt-1`} aria-hidden="true">
                <path d="M0,0 C480,64 960,64 1440,0 L1440,64 L0,64 Z" />
            </svg>
        </div>
    );
}

export default function ImageCarousel() {
    const [slides, setSlides] = useState([]);
    const [current, setCurrent] = useState(0);
    const [loaded, setLoaded] = useState(false);
    const [paused, setPaused] = useState(false);
    const [stopped, setStopped] = useState(false);
    const timerRef = useRef(null);

    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setStopped(true);
    }, []);

    useEffect(() => {
        carouselService.getAll()
            .then(res => setSlides(res.data || []))
            .catch(() => setSlides([]))
            .finally(() => setLoaded(true));
    }, []);

    const next = useCallback(() => {
        setCurrent(c => (c + 1) % slides.length);
    }, [slides.length]);

    const goTo = useCallback((index) => {
        setCurrent(index);
        setPaused(true);
        setTimeout(() => setPaused(false), 7000);
    }, []);

    useEffect(() => {
        if (slides.length <= 1 || paused || stopped) return;
        timerRef.current = setInterval(next, 5000);
        return () => clearInterval(timerRef.current);
    }, [slides.length, paused, stopped, next]);

    // Sin fotos (o mientras carga): solo la transición del cuadro de honor al blog
    if (!loaded || slides.length === 0) return <Wave fill="fill-white" />;

    const slide = slides[current];
    const hasContent = slide.title || slide.subtitle;

    return (
        <>
        <Wave fill="fill-neutral-950" />
        <section
            className="relative w-full overflow-hidden bg-neutral-950"
            style={{ height: 'clamp(260px, 52vw, 600px)' }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false); }}
        >
            {/* ── Slides ── */}
            {slides.map((s, i) => (
                <div
                    key={s._id}
                    aria-hidden={i !== current}
                    className="absolute inset-0 transition-opacity duration-700 ease-in-out"
                    style={{ opacity: i === current ? 1 : 0, zIndex: i === current ? 10 : 0 }}
                >
                    {/* Imagen: ocupa todo el contenedor sin distorsión */}
                    <img
                        src={s.image.url}
                        alt={s.title || `Slide ${i + 1}`}
                        className="absolute inset-0 w-full h-full object-cover"
                        loading={i === 0 ? 'eager' : 'lazy'}
                        style={{
                            transform: i === current ? 'scale(1.04)' : 'scale(1)',
                            transition: 'transform 8s ease-out',
                        }}
                    />

                    {/* Overlay base: siempre oscurece bordes para que el contenido sea legible */}
                    <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/75 via-neutral-950/15 to-neutral-950/35" />

                    {/* Overlay lateral: solo cuando hay texto, mejora la legibilidad */}
                    {(s.title || s.subtitle) && (
                        <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/65 via-neutral-950/20 to-transparent" />
                    )}
                </div>
            ))}

            {/* ── Zona de contenido — posición fija, siempre consistente ── */}
            {hasContent && (
                <div className="absolute inset-0 z-20 flex items-end pointer-events-none">
                    <div className="w-full max-w-6xl mx-auto px-6 sm:px-10 pb-14 sm:pb-16">
                        <div key={current} className="max-w-xl animate-fade-in-up-d1 pointer-events-auto">
                            {slide.title && (
                                <h2
                                    className="font-display font-bold text-white leading-tight drop-shadow-lg mb-2"
                                    style={{ fontSize: 'clamp(1.3rem, 3.2vw, 2.6rem)' }}
                                >
                                    {slide.title}
                                </h2>
                            )}
                            {slide.subtitle && (
                                <p
                                    className="text-white/80 leading-relaxed drop-shadow mb-5"
                                    style={{ fontSize: 'clamp(0.82rem, 1.3vw, 0.97rem)' }}
                                >
                                    {slide.subtitle}
                                </p>
                            )}
                            {slide.linkUrl && (
                                <Link
                                    href={slide.linkUrl}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl
                                        bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm
                                        transition-colors duration-200 shadow-lg"
                                >
                                    {slide.linkLabel || 'Ver más'}
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ── Flechas de navegación ── */}
            {slides.length > 1 && (
                <>
                    <button
                        onClick={() => goTo((current - 1 + slides.length) % slides.length)}
                        aria-label="Slide anterior"
                        className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-30
                            w-9 h-9 sm:w-11 sm:h-11 rounded-full
                            bg-black/35 hover:bg-black/55 backdrop-blur-sm
                            border border-white/15 hover:border-white/30
                            flex items-center justify-center text-white
                            transition-colors duration-200 cursor-pointer"
                    >
                        <LuChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => goTo((current + 1) % slides.length)}
                        aria-label="Slide siguiente"
                        className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-30
                            w-9 h-9 sm:w-11 sm:h-11 rounded-full
                            bg-black/35 hover:bg-black/55 backdrop-blur-sm
                            border border-white/15 hover:border-white/30
                            flex items-center justify-center text-white
                            transition-colors duration-200 cursor-pointer"
                    >
                        <LuChevronRight className="w-5 h-5" />
                    </button>
                </>
            )}

            {/* ── Indicadores (dots) ── */}
            {slides.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => setStopped(s => !s)}
                            aria-label={stopped ? 'Reanudar presentación' : 'Pausar presentación'}
                            className="mr-2 w-7 h-7 rounded-full bg-black/35 hover:bg-black/55 border border-white/15 flex items-center justify-center text-white cursor-pointer"
                        >
                            {stopped ? <LuPlay className="w-3.5 h-3.5" /> : <LuPause className="w-3.5 h-3.5" />}
                        </button>
                    {slides.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => goTo(i)}
                            aria-label={`Ir al slide ${i + 1}`}
                            aria-current={i === current ? 'true' : undefined}
                            className="h-6 flex items-center justify-center cursor-pointer"
                            style={{ width: i === current ? '28px' : '16px' }}
                        >
                            <span
                                className="block h-[7px] rounded-full transition-colors duration-300"
                                style={{
                                    width: i === current ? '24px' : '7px',
                                    background: i === current ? 'white' : 'rgba(255,255,255,0.35)',
                                }}
                            />
                        </button>
                    ))}
                </div>
            )}

            {/* ── Barra de progreso ── */}
            {slides.length > 1 && !paused && !stopped && (
                <div className="absolute bottom-0 left-0 right-0 z-30 h-0.5 bg-white/10">
                    <div
                        key={`${current}-bar`}
                        className="h-full bg-brand-500 origin-left"
                        style={{ animation: 'progress-bar 5s linear forwards' }}
                    />
                </div>
            )}
        </section>
        <Wave fill="fill-white" />
        </>
    );
}
