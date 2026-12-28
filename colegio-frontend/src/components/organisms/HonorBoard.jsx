import { useMemo } from 'react';
import { LuUser } from 'react-icons/lu';

// En pantallas grandes es un podio: 2.º a la izquierda, 1.º al centro y más alto, 3.º a la derecha.
// En el teléfono es una lista en orden.
const POSITIONS = [
    { position: 1, label: 'Primer puesto',  medal: 'bg-yellow-400 text-yellow-950', ring: 'ring-yellow-400', order: 'sm:order-2', block: 'sm:h-32', photo: 'sm:w-32 sm:h-32' },
    { position: 2, label: 'Segundo puesto', medal: 'bg-slate-300 text-slate-950',   ring: 'ring-slate-300',  order: 'sm:order-1', block: 'sm:h-24', photo: 'sm:w-24 sm:h-24' },
    { position: 3, label: 'Tercer puesto',  medal: 'bg-[#cd8a52] text-[#2a1504]',   ring: 'ring-[#cd8a52]',  order: 'sm:order-3', block: 'sm:h-20', photo: 'sm:w-24 sm:h-24' },
];

function PodiumPlace({ entry, place }) {
    return (
        <li className={`flex items-center gap-4 sm:flex-col sm:flex-1 sm:min-w-0 sm:gap-0 sm:text-center ${place.order}`}>
            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center
                sm:order-last sm:w-full sm:rounded-none sm:rounded-t-xl sm:flex-col sm:mt-5 ${place.block} ${place.medal}`}>
                <span aria-hidden="true" className="font-display font-bold text-lg sm:text-3xl leading-none tabular-nums">{place.position}</span>
                <span className="sr-only sm:not-sr-only sm:mt-1.5 sm:text-sm sm:font-semibold">{place.label}</span>
            </div>

            <div className={`flex-shrink-0 w-14 h-14 ${place.photo} rounded-full overflow-hidden bg-white/10 flex items-center justify-center
                ${entry ? `ring-2 ${place.ring}` : ''}`}>
                {entry?.photo?.url ? (
                    <img src={entry.photo.url} alt="" loading="lazy" className="w-full h-full object-cover" />
                ) : (
                    <LuUser aria-hidden="true" className="w-1/2 h-1/2 text-white/50" />
                )}
            </div>

            <p className={`min-w-0 break-words sm:mt-4 sm:px-2 ${entry ? 'font-display font-bold text-white leading-snug text-balance' : 'text-white/60'}`}>
                {entry ? entry.studentName : 'Sin asignar'}
            </p>
        </li>
    );
}

function LoadingSkeleton() {
    return (
        <div role="status" className="flex flex-col gap-20">
            <span className="sr-only">Cargando el cuadro de honor…</span>
            {[1, 2].map((i) => (
                <div key={i} className="max-w-2xl mx-auto w-full animate-pulse">
                    <div className="h-8 w-40 rounded-lg bg-white/10 mb-8 sm:mx-auto" />
                    <div className="hidden sm:flex items-end gap-3">
                        {['h-24', 'h-32', 'h-20'].map((h) => (
                            <div key={h} className="flex-1 flex flex-col items-center gap-5">
                                <div className="w-24 h-24 rounded-full bg-white/10" />
                                <div className={`w-full ${h} rounded-t-xl bg-white/10`} />
                            </div>
                        ))}
                    </div>
                    <div className="sm:hidden flex flex-col gap-4">
                        {[1, 2, 3].map((j) => <div key={j} className="h-14 rounded-xl bg-white/10" />)}
                    </div>
                </div>
            ))}
        </div>
    );
}

/** Podio de cada grado. Recibe solo los estudiantes de la jornada y el periodo elegidos. */
export default function HonorBoard({ entries = [], loading = false }) {
    const grades = useMemo(() => {
        const byGrade = {};
        for (const entry of entries) {
            const id = entry.grade?._id || entry.grade;
            if (!byGrade[id]) {
                byGrade[id] = { id, name: entry.grade?.name || 'Sin grado', order: entry.grade?.order ?? 99, entries: {} };
            }
            byGrade[id].entries[entry.position] = entry;
        }
        return Object.values(byGrade).sort((a, b) => a.order - b.order);
    }, [entries]);

    if (loading) return <LoadingSkeleton />;

    return (
        <div className="flex flex-col gap-16 sm:gap-20">
            {grades.map((grade) => (
                <section key={grade.id} aria-labelledby={`grado-${grade.id}`} className="max-w-2xl mx-auto w-full">
                    <h2 id={`grado-${grade.id}`} className="font-display text-2xl md:text-3xl font-bold text-white mb-6 sm:mb-8 sm:text-center">
                        {grade.name}
                    </h2>
                    <ol className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-3">
                        {POSITIONS.map((place) => (
                            <PodiumPlace key={place.position} place={place} entry={grade.entries[place.position]} />
                        ))}
                    </ol>
                </section>
            ))}
        </div>
    );
}
