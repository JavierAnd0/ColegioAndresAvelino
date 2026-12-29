import { notFound } from 'next/navigation';
import MainLayout from '@/components/templates/MainLayout';
import BackToActivities from '@/components/molecules/BackToActivities';
import PageHero from '@/components/molecules/PageHero';
import { activityTypeLabels, gradesLabel } from '@/lib/activityLabels';
import { buttonClass, linkClass } from '@/lib/publicStyles';
import { LuArrowUpRight } from 'react-icons/lu';



// Devuelve { activity } si existe, { missing: true } si la API dice que no existe
// (o el id no es válido) y lanza un error si la API no responde.
async function getActivity(id) {
    const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/activities/${encodeURIComponent(id)}`,
        { next: { revalidate: 60 } }
    );
    if (res.status === 404 || res.status === 400) return { missing: true };
    if (!res.ok) throw new Error(`La API respondió ${res.status} al pedir la actividad`);
    const data = await res.json();
    return data.data ? { activity: data.data } : { missing: true };
}

export async function generateMetadata({ params }) {
    const { id } = await params;
    let activity;
    try {
        ({ activity } = await getActivity(id));
    } catch {
        return { title: 'Actividades Educativas' };
    }
    if (!activity) return { title: 'Actividad no encontrada' };
    const label = activityTypeLabels[activity.type];
    const description = activity.description || `${label || 'Actividad'} para nuestros estudiantes.`;
    return {
        title: activity.title,
        description,
        openGraph: {
            title: activity.title,
            description,
            url: `/actividades/${activity._id}`,
            ...(activity.imageUrl && { images: [{ url: activity.imageUrl }] }),
        },
        alternates: { canonical: `/actividades/${activity._id}` },
    };
}

export default async function ActivityDetailPage({ params }) {
    const { id } = await params;
    const { activity, missing } = await getActivity(id);
    if (missing) notFound();
    const meta = [activityTypeLabels[activity.type] || activityTypeLabels.otro, gradesLabel(activity.targetGrades)].filter(Boolean).join(' · ');

    return (
        <MainLayout>
            <article>
                <PageHero
                    long
                    before={
                        <BackToActivities className="mb-5 inline-flex items-center min-h-11 font-semibold underline underline-offset-4 decoration-2 decoration-brand-400 hover:decoration-white">
                            Actividades educativas
                        </BackToActivities>
                    }
                    title={activity.title}
                    subtitle={
                        <>
                            <p className="font-semibold">{meta}</p>
                            {activity.description && <p className="mt-3">{activity.description}</p>}
                            {activity.source && <p className="mt-3 text-base text-brand-100">Fuente: {activity.source}</p>}
                        </>
                    }
                />

                <div className="max-w-6xl mx-auto px-4 py-10 md:py-16 flex flex-col items-start gap-10">
                    {/* Sin recorte: los dibujos para colorear se tienen que ver completos */}
                    {activity.imageUrl && <img src={activity.imageUrl} alt="" className="max-w-full h-auto max-h-[36rem]" />}

                    {activity.content && (
                        <section aria-labelledby="actividad-contenido" className="max-w-[65ch]">
                            <h2 id="actividad-contenido" className="text-2xl md:text-3xl font-bold tracking-[-0.02em] leading-tight text-neutral-900">
                                {activity.type === 'cuento' ? 'El cuento' : activity.type === 'lectura' ? 'La lectura' : 'Contenido'}
                            </h2>
                            <p className="mt-4 text-lg leading-relaxed text-neutral-900 whitespace-pre-wrap break-words">{activity.content}</p>
                        </section>
                    )}

                    {activity.fileUrl && (
                        <section>
                            <h2 className="text-2xl md:text-3xl font-bold tracking-[-0.02em] leading-tight text-neutral-900">Archivo para descargar</h2>
                            <p className="mt-2 text-neutral-800">Se abre en otra pestaña para verlo o imprimirlo.</p>
                            <a href={activity.fileUrl} target="_blank" rel="noopener noreferrer" className={`mt-5 ${buttonClass}`}>Abrir PDF</a>
                        </section>
                    )}

                    {activity.externalUrl && (
                        <a href={activity.externalUrl} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 min-h-11 ${linkClass}`}>
                            Ver fuente original
                            <LuArrowUpRight aria-hidden="true" className="h-4 w-4" />
                            <span className="sr-only">(se abre en otra pestaña)</span>
                        </a>
                    )}

                    <BackToActivities className={`inline-flex items-center min-h-11 ${linkClass}`}>Volver a actividades</BackToActivities>
                </div>
            </article>
        </MainLayout>
    );
}
