import { notFound } from 'next/navigation';
import MainLayout from '@/components/templates/MainLayout';
import ActivityTypePill from '@/components/molecules/ActivityTypePill';
import BackToActivities from '@/components/molecules/BackToActivities';
import { activityTypeLabels, gradesLabel } from '@/lib/activityLabels';
import { LuChevronLeft, LuFileText, LuExternalLink, LuBookOpen } from 'react-icons/lu';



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

    return (
        <MainLayout>
            <article>

                {/* ── Hero ── */}
                <section className="relative bg-neutral-950 overflow-hidden pt-12 pb-24">

                    <div className="max-w-3xl mx-auto px-4 relative z-10">
                        {/* Volver */}
                        <BackToActivities
                            className="inline-flex items-center gap-1.5 text-sm text-neutral-300 hover:text-white hover:underline
                                underline-offset-2 mb-8"
                        >
                            <LuChevronLeft aria-hidden="true" className="w-4 h-4" />
                            Actividades educativas
                        </BackToActivities>

                        {/* Badges */}
                        <div className="flex items-center gap-3 flex-wrap mb-5">
                            <ActivityTypePill type={activity.type} />
                            {activity.targetGrades?.length > 0 && (
                                <span className="text-sm text-neutral-300">{gradesLabel(activity.targetGrades)}</span>
                            )}
                        </div>

                        {/* Título */}
                        <h1 className="font-display text-4xl md:text-5xl font-bold text-white leading-tight mb-4">
                            {activity.title}
                        </h1>

                        {activity.description && (
                            <p className="text-neutral-300 text-lg leading-relaxed">{activity.description}</p>
                        )}

                        {activity.source && (
                            <p className="text-sm text-neutral-400 mt-4">Fuente: {activity.source}</p>
                        )}
                    </div>

                    <div className="absolute -bottom-px left-0 right-0 pointer-events-none leading-[0]">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 60" className="w-full fill-white">
                            <path d="M0,60 L0,30 C360,0 720,60 1080,30 C1260,15 1380,30 1440,20 L1440,60 Z" />
                        </svg>
                    </div>
                </section>

                {/* ── Imagen ── */}
                {activity.imageUrl && (
                    <div className="max-w-3xl mx-auto px-4 -mt-8 relative z-10 mb-10">
                        {/* Sin recorte: los dibujos para colorear se tienen que ver completos */}
                        <img
                            src={activity.imageUrl}
                            alt=""
                            className="w-full h-auto max-h-[36rem] object-contain bg-neutral-100 rounded-2xl border border-neutral-200"
                        />
                    </div>
                )}

                {/* ── Contenido ── */}
                <div className="max-w-3xl mx-auto px-4 py-4 pb-16">

                    {/* Texto del cuento/lectura */}
                    {activity.content && (
                        <section aria-labelledby="actividad-contenido" className="bg-neutral-50 border border-neutral-200 rounded-2xl p-6 sm:p-9 mb-8">
                            <h2 id="actividad-contenido" className="flex items-center gap-2 font-display font-bold text-neutral-900 text-xl mb-5">
                                <LuBookOpen aria-hidden="true" className="w-5 h-5 text-brand-700" />
                                {activity.type === 'cuento' ? 'El cuento' : activity.type === 'lectura' ? 'La lectura' : 'Contenido'}
                            </h2>
                            <p className="text-neutral-800 text-lg leading-relaxed whitespace-pre-wrap">
                                {activity.content}
                            </p>
                        </section>
                    )}

                    {/* PDF */}
                    {activity.fileUrl && (
                        <div className="mb-8">
                            <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-8 flex flex-col items-center gap-5">
                                <LuFileText aria-hidden="true" className="h-10 w-10 text-neutral-500" />
                                <div className="text-center">
                                    <h2 className="font-display font-bold text-neutral-900 text-lg">Archivo para descargar</h2>
                                    <p className="text-sm text-neutral-600 mt-1">Se abre en otra pestaña para verlo o imprimirlo.</p>
                                </div>
                                <a
                                    href={activity.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-700 text-white text-sm font-semibold
                                        hover:bg-brand-800 transition-colors"
                                >
                                    Abrir PDF
                                </a>
                            </div>
                        </div>
                    )}

                    {/* Link externo */}
                    {activity.externalUrl && (
                        <div className="border-t border-neutral-100 pt-6">
                            <a
                                href={activity.externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700
                                    underline underline-offset-2 hover:text-brand-800"
                            >
                                Ver fuente original
                                <LuExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                                <span className="sr-only">(se abre en otra pestaña)</span>
                            </a>
                        </div>
                    )}

                    {/* Volver */}
                    <div className="mt-10 pt-8 border-t border-neutral-100">
                        <BackToActivities
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-600
                                hover:text-neutral-900 hover:underline underline-offset-2"
                        >
                            <LuChevronLeft aria-hidden="true" className="w-4 h-4" />
                            Volver a actividades
                        </BackToActivities>
                    </div>
                </div>

            </article>
        </MainLayout>
    );
}
