import { eventCategory, eventSchedule } from '@/lib/events';
import { LuMapPin, LuClock } from 'react-icons/lu';

/** Evento completo. La fecha la pone quien lo muestra (el día elegido o el grupo de la lista). */
export default function EventCard({ event }) {
    const { title, description, category, location, color } = event;
    const cat = eventCategory(category);

    return (
        <article className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
            <div className="h-1 w-full" style={{ backgroundColor: color || '#171717' }} />
            <div className="p-5 flex flex-col gap-2">
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                    <h4 className="font-display font-semibold text-neutral-900 text-lg leading-snug min-w-0 break-words">{title}</h4>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold ${cat.pill}`}>
                        {cat.label}
                    </span>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-neutral-700">
                    <p className="flex items-center gap-1.5">
                        <LuClock aria-hidden="true" className="w-4 h-4 flex-shrink-0 text-neutral-500" />
                        {eventSchedule(event)}
                    </p>
                    {location && (
                        <p className="flex items-center gap-1.5 min-w-0">
                            <LuMapPin aria-hidden="true" className="w-4 h-4 flex-shrink-0 text-neutral-500" />
                            {location}
                        </p>
                    )}
                </div>
                {description && (
                    <p className="text-neutral-600 leading-relaxed max-w-prose whitespace-pre-line break-words">{description}</p>
                )}
            </div>
        </article>
    );
}
