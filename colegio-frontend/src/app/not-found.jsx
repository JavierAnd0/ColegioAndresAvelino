import Link from 'next/link';
import MessagePage from '@/components/molecules/MessagePage';
import { buttonClass, linkClass } from '@/lib/publicStyles';

const links = [
    { label: 'Actividades', href: '/actividades' },
    { label: 'Blog', href: '/blog' },
    { label: 'Calendario', href: '/calendario' },
    { label: 'Contacto', href: '/contacto' },
];

export default function NotFound() {
    return (
        <MessagePage title="Página no encontrada" text="Puede que el enlace esté mal escrito o que la página se haya movido.">
            <Link href="/" className={buttonClass}>
                Volver al inicio
            </Link>
            <nav aria-label="Otras secciones">
                <ul className="flex flex-wrap gap-x-6">
                    {links.map((l) => (
                        <li key={l.href}>
                            <Link href={l.href} className={`inline-flex items-center min-h-11 ${linkClass}`}>{l.label}</Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </MessagePage>
    );
}
