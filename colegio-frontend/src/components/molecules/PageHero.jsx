/**
 * Encabezado de las páginas interiores: la misma franja verde lisa de la portada.
 * `before` va encima del título (un enlace para volver).
 */
export default function PageHero({ title, subtitle, before, long = false }) {
    return (
        <section className="bg-brand-800 text-white">
            <div className="max-w-6xl mx-auto px-4 py-10 md:py-14">
                {before}
                <h1 className={`font-bold text-balance break-words ${long
                    ? 'max-w-4xl text-3xl sm:text-4xl md:text-5xl tracking-[-0.025em] leading-[1.08]'
                    : 'text-[clamp(2.5rem,7vw,4.5rem)] tracking-[-0.035em] leading-none -ml-[0.04em]'}`}>
                    {title}
                </h1>
                {subtitle && <div className="mt-4 max-w-[60ch] text-lg leading-relaxed text-pretty">{subtitle}</div>}
            </div>
        </section>
    );
}
