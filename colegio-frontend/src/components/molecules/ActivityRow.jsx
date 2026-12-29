import Link from 'next/link';
import { activityTypeLabels, gradesLabel } from '@/lib/activityLabels';
import { LuArrowUpRight } from 'react-icons/lu';

// Adónde lleva la actividad: se lee aquí, abre un PDF o sale a otro sitio
function getAction({ type, fileUrl, content, externalUrl, source, _id }) {
    if (type === 'colorear' && fileUrl) return { href: fileUrl, external: true, label: 'Abrir el PDF' };
    if ((type === 'cuento' || type === 'lectura') && content) return { href: `/actividades/${_id}`, label: 'Leer aquí' };
    if (externalUrl) return { href: externalUrl, external: true, label: source ? `Abrir en ${source}` : 'Abrir en otro sitio' };
    return { href: `/actividades/${_id}`, label: 'Ver la actividad' };
}

export default function ActivityRow({ activity }) {
    const { title, description, type, targetGrades = [], imageUrl, source, isNew } = activity;
    const action = getAction(activity);
    const meta = [isNew && 'Nueva', activityTypeLabels[type] || activityTypeLabels.otro, gradesLabel(targetGrades)].filter(Boolean).join(' · ');
    const Wrapper = action.external ? 'a' : Link;

    return (
        <li className="border-t border-neutral-300 last:border-b">
            <Wrapper
                href={action.href}
                {...(action.external && { target: '_blank', rel: 'noopener noreferrer' })}
                className="group flex items-start justify-between gap-5 py-6"
            >
                <div className="min-w-0">
                    <h2 className="text-lg sm:text-xl font-bold leading-snug text-neutral-900 break-words group-hover:underline underline-offset-4 decoration-2">
                        {title}
                    </h2>
                    <p className="mt-1 text-neutral-700">{meta}</p>
                    {description && (
                        <p className="mt-2 max-w-[60ch] leading-relaxed text-neutral-800 line-clamp-2">{description}</p>
                    )}
                    <p className="mt-2 font-semibold text-brand-800">
                        {action.label}
                        {action.external && (
                            <>
                                <LuArrowUpRight aria-hidden="true" className="inline-block ml-1 w-4 h-4 align-[-0.15em]" />
                                <span className="sr-only"> (se abre en otra pestaña)</span>
                            </>
                        )}
                    </p>
                    {source && action.label !== `Abrir en ${source}` && <p className="mt-1 text-sm text-neutral-700">Fuente: {source}</p>}
                </div>
                {imageUrl && (
                    <img src={imageUrl} alt="" loading="lazy" className="w-24 h-24 sm:w-44 sm:h-32 flex-shrink-0 object-cover bg-neutral-100" />
                )}
            </Wrapper>
        </li>
    );
}
