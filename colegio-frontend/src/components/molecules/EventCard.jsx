import { eventCategory, eventSchedule } from '@/lib/events';

const DEFAULT_COLOR = '#171717';

/** Evento completo. La fecha la pone quien lo muestra (el día elegido o el grupo de la lista). */
export default function EventCard({ event }) {
    const { title, description, category, location, color } = event;
    const cat = eventCategory(category);
    // El color elegido en el panel manda; si no se eligió, va el de la categoría
    const custom = color && color !== DEFAULT_COLOR ? { backgroundColor: color } : undefined;

    return (
        <article>
            <h4 className="text-lg sm:text-xl font-bold leading-snug text-neutral-900 break-words">{title}</h4>
            <p className="mt-1 text-neutral-700 break-words">{[eventSchedule(event), location].filter(Boolean).join(' · ')}</p>
            <p className="mt-1 flex items-center gap-2 text-neutral-700">
                <span aria-hidden="true" className={`w-3 h-3 flex-shrink-0 ${custom ? '' : cat.dot}`} style={custom} />
                {cat.label}
            </p>
            {description && (
                <p className="mt-2 max-w-[65ch] leading-relaxed text-neutral-800 whitespace-pre-line break-words">{description}</p>
            )}
        </article>
    );
}
