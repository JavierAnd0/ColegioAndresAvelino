import Link from 'next/link';

/** Sección de la portada: título y enlace a la izquierda, contenido a la derecha. */
export default function HomeSection({ title, note, href, linkText, tint = false, children }) {
    return (
        <section className={tint ? 'bg-neutral-100' : 'bg-white'}>
            <div className="max-w-6xl mx-auto px-4 py-14 md:py-20 grid gap-5 lg:grid-cols-[17rem_1fr] lg:gap-16">
                <div className="lg:sticky lg:top-24 lg:self-start">
                    <h2 className="text-3xl md:text-4xl font-bold tracking-[-0.025em] leading-[1.05] text-neutral-900 text-balance">
                        {title}
                    </h2>
                    {note && <p className="mt-3 text-neutral-700">{note}</p>}
                    <Link
                        href={href}
                        className="mt-3 inline-flex items-center min-h-11 font-semibold text-brand-800 underline underline-offset-4 decoration-2 decoration-brand-300 hover:decoration-brand-800"
                    >
                        {linkText}
                    </Link>
                </div>
                <div className="min-w-0">{children}</div>
            </div>
        </section>
    );
}

export function HomeSectionError({ message, onRetry }) {
    return (
        <div role="alert" className="flex flex-wrap items-center gap-x-4">
            <p className="text-neutral-800">{message}</p>
            <button
                type="button"
                onClick={onRetry}
                className="min-h-11 font-semibold text-brand-800 underline underline-offset-4 cursor-pointer"
            >
                Reintentar
            </button>
        </div>
    );
}

export function HomeSectionSkeleton({ rows = 3 }) {
    return (
        <div role="status" className="animate-pulse">
            <span className="sr-only">Cargando…</span>
            {Array.from({ length: rows }, (_, i) => i).map((i) => (
                <div key={i} className="py-5 border-t border-neutral-200">
                    <div className="h-6 w-2/3 bg-neutral-200/70" />
                    <div className="mt-2 h-4 w-1/3 bg-neutral-200/70" />
                </div>
            ))}
        </div>
    );
}
