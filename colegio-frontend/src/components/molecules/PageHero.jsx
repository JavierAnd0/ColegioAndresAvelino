/**
 * Encabezado de las páginas públicas interiores. Mismo estilo que el blog y las
 * actividades: fondo oscuro, título con la última parte en color y ola inferior.
 */
export default function PageHero({ title, accent, accentClassName = 'gradient-text', subtitle, children }) {
    return (
        <section className="relative bg-neutral-950 overflow-hidden pt-20 pb-24">
            <div className="max-w-6xl mx-auto px-4 relative z-10">
                <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-5 text-balance">
                    {title} <span className={accentClassName}>{accent}</span>
                </h1>
                {subtitle && <p className="text-neutral-300 text-lg max-w-xl text-pretty">{subtitle}</p>}
                {children}
            </div>

            <div className="absolute -bottom-px left-0 right-0 pointer-events-none leading-[0]">
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="1 0 1438 60" className="w-full fill-white">
                    <path d="M0,60 L0,30 C360,0 720,60 1080,30 C1260,15 1380,30 1440,20 L1440,60 Z" />
                </svg>
            </div>
        </section>
    );
}
