import { useMemo } from 'react';
import HonorPlaces from '@/components/molecules/HonorPlaces';
import { PageSectionSkeleton } from '@/components/molecules/PageSection';

/** Los tres primeros puestos de cada grado. Recibe solo los estudiantes de la jornada y el periodo elegidos. */
export default function HonorBoard({ entries = [], loading = false }) {
    const grades = useMemo(() => {
        const byGrade = {};
        for (const entry of entries) {
            const id = entry.grade?._id || entry.grade;
            if (!byGrade[id]) {
                byGrade[id] = { id, name: entry.grade?.name || 'Sin grado', order: entry.grade?.order ?? 99, places: {} };
            }
            byGrade[id].places[entry.position] = entry;
        }
        return Object.values(byGrade).sort((a, b) => a.order - b.order);
    }, [entries]);

    if (loading) return <PageSectionSkeleton rows={4} />;

    return grades.map((grade) => (
        <section key={grade.id} aria-labelledby={`grado-${grade.id}`}
            className="py-8 md:py-10 border-t border-neutral-300 first:border-t-0 first:pt-0 grid gap-5 lg:grid-cols-[17rem_1fr] lg:gap-16">
            <h2 id={`grado-${grade.id}`} className="text-3xl md:text-4xl font-bold tracking-[-0.025em] leading-[1.05] text-neutral-900 break-words">
                {grade.name}
            </h2>
            <HonorPlaces places={grade.places} />
        </section>
    ));
}
