import { photoSources } from '@/lib/photoSources';

const PLACES = [
    { position: 1, label: 'Primer puesto' },
    { position: 2, label: 'Segundo puesto' },
    { position: 3, label: 'Tercer puesto' },
];

const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();

/** Los tres primeros puestos de un grado, en orden. `places`: estudiante por número de puesto. */
export default function HonorPlaces({ places }) {
    return (
        <ol className="grid gap-5 sm:grid-cols-3">
            {PLACES.filter(({ position }) => places[position]).map(({ position, label }) => {
                const { photo, studentName } = places[position];
                return (
                    <li key={position} className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2.5 min-w-0">
                        {photo?.url ? (
                            <img {...photoSources(photo.url, [160, 320, 560])} sizes="(min-width: 640px) 30vw, 56px" alt="" loading="lazy" className="w-14 h-14 sm:w-full sm:h-auto sm:aspect-square flex-shrink-0 object-cover bg-neutral-200" />
                        ) : (
                            <span aria-hidden="true" className="w-14 h-14 sm:w-full sm:h-auto sm:aspect-square flex-shrink-0 flex items-center justify-center bg-brand-800 text-white text-lg sm:text-4xl font-bold">
                                {initials(studentName)}
                            </span>
                        )}
                        <p className="min-w-0 leading-snug">
                            <span className="block font-bold text-neutral-900 break-words">{studentName}</span>
                            <span className="block text-neutral-700">{label}</span>
                        </p>
                    </li>
                );
            })}
        </ol>
    );
}
