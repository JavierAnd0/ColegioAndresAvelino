'use client';
import * as Sentry from '@sentry/nextjs';
import { useState, useEffect } from 'react';
import MainLayout from '@/components/templates/MainLayout';
import PageHero from '@/components/molecules/PageHero';
import PageSection from '@/components/molecules/PageSection';
import JornadaToggle from '@/components/molecules/JornadaToggle';
import LoadError from '@/components/molecules/LoadError';
import { teacherService } from '@/services/teacherService';
import { photoSources } from '@/lib/photoSources';

const cifras = [
    { value: '+200', label: 'Estudiantes activos' },
    { value: '+10', label: 'Docentes calificados' },
    { value: '+40', label: 'Años de trayectoria' },
];

const valores = [
    {
        title: 'Excelencia académica',
        desc: 'Comprometidos con los más altos estándares de calidad educativa y formación integral.',
    },
    {
        title: 'Valores y ética',
        desc: 'Formamos personas íntegras con principios sólidos que guían su vida y sus decisiones.',
    },
    {
        title: 'Desarrollo integral',
        desc: 'Potenciamos las habilidades académicas, sociales y emocionales de cada estudiante.',
    },
    {
        title: 'Compromiso social',
        desc: 'Educamos ciudadanos responsables con su comunidad, su región y su entorno natural.',
    },
];

const historia = [
    {
        year: '2000',
        title: 'Fundación',
        text: 'Nace la institución con 120 estudiantes y 8 docentes comprometidos con la educación de calidad en nuestra región.',
    },
    {
        year: '2005',
        title: 'Expansión',
        text: 'Apertura de la sección de bachillerato y ampliación de la planta física, consolidando la educación básica y media.',
    },
    {
        year: '2015',
        title: 'Reconocimiento',
        text: 'Obtención del reconocimiento como institución de alto desempeño académico a nivel departamental.',
    },
    {
        year: '2024',
        title: 'Hoy',
        text: 'Más de 500 estudiantes y 40 docentes, con egresados destacados en universidades del país y el exterior.',
    },
];

export default function NosotrosPage() {
    const [jornada, setJornada] = useState('manana');
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    // biome-ignore lint/correctness/useExhaustiveDependencies: reloadKey vuelve a pedir los docentes al pulsar Reintentar
    useEffect(() => {
        // Si se cambia de jornada antes de que llegue la respuesta, la anterior se descarta
        let current = true;
        setLoading(true);
        setLoadError(false);
        teacherService.getAll(jornada)
            .then((res) => { if (current) setTeachers(res.data?.data || []); })
            .catch((error) => {
                Sentry.captureException(error);
                if (current) { setTeachers([]); setLoadError(true); }
            })
            .finally(() => { if (current) setLoading(false); });
        return () => { current = false; };
    }, [jornada, reloadKey]);

    return (
        <MainLayout>
            <PageHero
                title="Nosotros"
                subtitle="Institución Educativa Misael Pastrana Borrero, sede Longas. Rivera, Huila."
                aside={
                    <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
                        {cifras.map((c) => (
                            <div key={c.label} className="contents">
                                <dt className="text-brand-100">{c.label}</dt>
                                <dd className="font-semibold tabular-nums">{c.value}</dd>
                            </div>
                        ))}
                    </dl>
                }
            />

            <PageSection title="Misión y visión">
                <div className="max-w-[60ch] flex flex-col gap-8">
                    <div>
                        <h3 className="text-xl font-bold text-neutral-900">Misión</h3>
                        <p className="mt-2 text-lg leading-relaxed text-neutral-800 text-pretty">
                            Formar ciudadanos íntegros, críticos y competentes mediante una educación de calidad que desarrolle sus dimensiones cognitiva, social, ética y espiritual, para que contribuyan positivamente a la transformación del entorno en la comunidad del municipio de Rivera.
                        </p>
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-neutral-900">Visión</h3>
                        <p className="mt-2 text-lg leading-relaxed text-neutral-800 text-pretty">
                            Para 2030 ser reconocidos como una institución educativa líder en la región, destacada por la excelencia académica, la innovación pedagógica y la formación en valores, generando egresados que impacten positivamente a la sociedad.
                        </p>
                    </div>
                </div>
            </PageSection>

            <PageSection tint title="Nuestros valores">
                <dl className="border-b border-neutral-300">
                    {valores.map(({ title, desc }) => (
                        <div key={title} className="grid sm:grid-cols-[14rem_1fr] gap-x-6 gap-y-1 py-5 border-t border-neutral-300">
                            <dt className="text-lg font-bold leading-snug text-neutral-900">{title}</dt>
                            <dd className="leading-relaxed text-neutral-800">{desc}</dd>
                        </div>
                    ))}
                </dl>
            </PageSection>

            <PageSection title="Nuestra historia">
                <ol className="border-b border-neutral-300">
                    {historia.map((item) => (
                        <li key={item.year} className="grid sm:grid-cols-[14rem_1fr] gap-x-6 gap-y-2 py-6 border-t border-neutral-300">
                            <p className="text-4xl sm:text-5xl font-bold tracking-tight tabular-nums leading-none text-brand-800">{item.year}</p>
                            <div>
                                <h3 className="text-lg sm:text-xl font-bold leading-snug text-neutral-900">{item.title}</h3>
                                <p className="mt-1 leading-relaxed text-neutral-800 max-w-[60ch]">{item.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </PageSection>

            <PageSection tint title="Docentes">
                <JornadaToggle value={jornada} onChange={setJornada} />

                <div className="mt-7">
                    {loading ? (
                        <div role="status" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-7 animate-pulse">
                            <span className="sr-only">Cargando docentes…</span>
                            {[1, 2, 3, 4].map((i) => <div key={i} className="aspect-square bg-neutral-200" />)}
                        </div>
                    ) : loadError ? (
                        <LoadError title="No pudimos cargar los docentes" onRetry={() => setReloadKey((k) => k + 1)} />
                    ) : teachers.length === 0 ? (
                        <p className="py-4 text-neutral-800">Todavía no hay docentes registrados en esta jornada.</p>
                    ) : (
                        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-7">
                            {teachers.map((teacher) => (
                                <li key={teacher._id} className="min-w-0">
                                    {teacher.photo?.url ? (
                                        <img {...photoSources(teacher.photo.url, [320, 560])} sizes="(min-width: 1024px) 180px, 45vw" alt="" loading="lazy" className="w-full aspect-square object-cover bg-neutral-200" />
                                    ) : (
                                        <span aria-hidden="true" className="w-full aspect-square flex items-center justify-center bg-brand-800 text-white text-4xl font-bold">
                                            {teacher.name.charAt(0).toUpperCase()}
                                        </span>
                                    )}
                                    <p className="mt-2.5 leading-snug">
                                        <span className="block font-bold text-neutral-900 break-words">{teacher.name}</span>
                                        {teacher.cargo && <span className="block text-neutral-700">{teacher.cargo}</span>}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </PageSection>
        </MainLayout>
    );
}
