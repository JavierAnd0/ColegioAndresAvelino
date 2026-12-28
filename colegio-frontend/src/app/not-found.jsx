import Link from 'next/link';
import MainLayout from '@/components/templates/MainLayout';

const links = [
    { label: 'Actividades', href: '/actividades' },
    { label: 'Blog', href: '/blog' },
    { label: 'Calendario', href: '/calendario' },
    { label: 'Contacto', href: '/contacto' },
];

export default function NotFound() {
    return (
        <MainLayout>
            <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-16 text-center gap-4">
                <h1 className="font-display font-bold text-neutral-900 text-3xl md:text-4xl">Página no encontrada</h1>
                <p className="text-neutral-600 max-w-sm">
                    Puede que el enlace esté mal escrito o que la página se haya movido.
                </p>
                <Link href="/"
                    className="mt-2 inline-flex items-center px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold hover:bg-brand-800 transition-colors">
                    Volver al inicio
                </Link>
                <nav aria-label="Otras secciones" className="mt-4">
                    <ul className="flex flex-wrap justify-center gap-x-6 gap-y-1">
                        {links.map((l) => (
                            <li key={l.href}>
                                <Link href={l.href} className="inline-block py-2 text-sm font-semibold text-brand-700 underline underline-offset-2">{l.label}</Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </MainLayout>
    );
}
