'use client';
import { useEffect, useRef, useState } from 'react';

const directionStyles = {
    up:    { hidden: 'opacity-0 translate-y-8',  visible: 'opacity-100 translate-y-0' },
    down:  { hidden: 'opacity-0 -translate-y-8', visible: 'opacity-100 translate-y-0' },
    left:  { hidden: 'opacity-0 translate-x-8',  visible: 'opacity-100 translate-x-0' },
    right: { hidden: 'opacity-0 -translate-x-8', visible: 'opacity-100 translate-x-0' },
    scale: { hidden: 'opacity-0 scale-95',        visible: 'opacity-100 scale-100' },
    fade:  { hidden: 'opacity-0',                 visible: 'opacity-100' },
};

/**
 * Muestra el contenido con una entrada suave al hacer scroll.
 * El contenido es visible por defecto (HTML del servidor, sin JS, buscadores):
 * solo se oculta, para animarlo, lo que está fuera de la pantalla cuando el
 * script ya corrió y el usuario no pidió menos movimiento.
 */
export default function ScrollReveal({
    children,
    className = '',
    delay = 0,
    direction = 'up',
    threshold = 0.12,
}) {
    const ref = useRef(null);
    const [state, setState] = useState('static'); // static | hidden | visible

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (el.getBoundingClientRect().top < window.innerHeight) return;

        setState('hidden');
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setState('visible');
                    observer.disconnect();
                }
            },
            { threshold, rootMargin: '0px 0px -40px 0px' }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [threshold]);

    const styles = directionStyles[direction] || directionStyles.up;
    const motion = state === 'static'
        ? ''
        : `transition-[opacity,translate,scale] duration-700 ease-out ${state === 'hidden' ? styles.hidden : styles.visible}`;

    return (
        <div
            ref={ref}
            className={`${motion} ${className}`}
            style={state === 'static' ? undefined : { transitionDelay: `${delay}ms` }}
        >
            {children}
        </div>
    );
}
