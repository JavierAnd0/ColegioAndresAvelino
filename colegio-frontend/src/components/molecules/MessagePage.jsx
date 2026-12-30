import MainLayout from '@/components/templates/MainLayout';

/** Página con un solo mensaje: no encontrada, error de carga… Las acciones van en `children`. */
export default function MessagePage({ title, text, role, children }) {
    return (
        <MainLayout>
            <div role={role} className="max-w-6xl mx-auto px-4 py-16 md:py-24 min-h-[55vh]">
                <h1 className="text-4xl md:text-5xl font-bold tracking-[-0.03em] leading-[1.05] text-neutral-900 text-balance">{title}</h1>
                <p className="mt-4 max-w-[50ch] text-lg leading-relaxed text-neutral-800">{text}</p>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">{children}</div>
            </div>
        </MainLayout>
    );
}
