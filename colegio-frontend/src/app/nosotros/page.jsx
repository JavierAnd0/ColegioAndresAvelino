'use client';
import * as Sentry from '@sentry/nextjs';
import { useState, useEffect } from 'react';
import MainLayout from '@/components/templates/MainLayout';
import PageHero from '@/components/molecules/PageHero';
import JornadaToggle from '@/components/molecules/JornadaToggle';
import LoadError from '@/components/molecules/LoadError';
import { teacherService } from '@/services/teacherService';
import { LuGraduationCap, LuHandshake, LuSprout, LuGlobe } from 'react-icons/lu';

const cifras = [
    { value: '+200', label: 'Estudiantes activos' },
    { value: '+10', label: 'Docentes calificados' },
    { value: '+40', label: 'Años de trayectoria' },
];

const valores = [
    {
        Icon: LuGraduationCap,
        title: 'Excelencia académica',
        desc: 'Comprometidos con los más altos estándares de calidad educativa y formación integral.',
    },
    {
        Icon: LuHandshake,
        title: 'Valores y ética',
        desc: 'Formamos personas íntegras con principios sólidos que guían su vida y sus decisiones.',
    },
    {
        Icon: LuSprout,
        title: 'Desarrollo integral',
        desc: 'Potenciamos las habilidades académicas, sociales y emocionales de cada estudiante.',
    },
    {
        Icon: LuGlobe,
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

const h2 = 'font-display text-3xl md:text-4xl font-bold text-balance';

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
                title={<>Más de 25 años<br /></>}
                accent="formando líderes"
                subtitle="Construimos el futuro de nuestra comunidad con valores sólidos, excelencia académica y compromiso social inquebrantable."
            >
                <dl className="mt-10 grid grid-cols-3 sm:flex gap-x-4 sm:gap-x-12">
                    {cifras.map((c) => (
                        <div key={c.label} className="flex flex-col-reverse justify-end">
                            <dt className="text-sm text-neutral-300">{c.label}</dt>
                            <dd className="font-display text-2xl font-bold text-white tabular-nums">{c.value}</dd>
                        </div>
                    ))}
                </dl>
            </PageHero>

            {/* ── Misión y visión ── */}
            <section className="pt-12 pb-20">
                <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-2 gap-6 md:gap-8">
                    <div className="py-2 md:py-10 md:pr-6">
                        <h2 className={`${h2} text-neutral-900 mb-4`}>Misión</h2>
                        <p className="text-lg text-neutral-700 leading-relaxed text-pretty">
                            Formar ciudadanos íntegros, críticos y competentes mediante una educación de calidad que desarrolle sus dimensiones cognitiva, social, ética y espiritual, para que contribuyan positivamente a la transformación del entorno en la comunidad del municipio de Rivera.
                        </p>
                    </div>
                    <div className="bg-brand-900 rounded-2xl p-6 sm:p-10">
                        <h2 className={`${h2} text-white mb-4`}>Visión</h2>
                        <p className="text-lg text-brand-100 leading-relaxed text-pretty">
                            Para 2030 ser reconocidos como una institución educativa líder en la región, destacada por la excelencia académica, la innovación pedagógica y la formación en valores, generando egresados que impacten positivamente a la sociedad.
                        </p>
                    </div>
                </div>
            </section>

            {/* ── Valores ── */}
            <section className="py-20 bg-neutral-50">
                <div className="max-w-6xl mx-auto px-4 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-12 gap-y-10">
                    <div>
                        <h2 className={`${h2} text-neutral-900`}>Nuestros valores</h2>
                        <p className="text-neutral-700 mt-4 max-w-sm leading-relaxed">
                            Los principios que guían nuestra labor educativa y definen quiénes somos cada día.
                        </p>
                    </div>
                    <ul className="grid sm:grid-cols-2 gap-x-10 gap-y-10">
                        {valores.map(({ Icon, title, desc }) => (
                            <li key={title}>
                                <h3 className="font-display text-lg font-bold text-neutral-900 flex items-center gap-2.5 mb-2">
                                    <Icon aria-hidden="true" className="w-5 h-5 flex-shrink-0 text-brand-700" />
                                    {title}
                                </h3>
                                <p className="text-neutral-700 leading-relaxed">{desc}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* ── Historia ── */}
            <section className="py-20">
                <div className="max-w-6xl mx-auto px-4 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-12 gap-y-10">
                    <h2 className={`${h2} text-neutral-900`}>Nuestra historia</h2>
                    <ol className="border-t border-neutral-200">
                        {historia.map((item) => (
                            <li key={item.year} className="grid sm:grid-cols-[7rem_minmax(0,1fr)] gap-x-6 gap-y-1 py-6 border-b border-neutral-200">
                                <p className="font-display text-2xl font-bold text-brand-700 tabular-nums leading-tight">{item.year}</p>
                                <div>
                                    <h3 className="font-display text-lg font-bold text-neutral-900 mb-1">{item.title}</h3>
                                    <p className="text-neutral-700 leading-relaxed max-w-prose">{item.text}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* ── Equipo ── */}
            <section className="py-20 bg-neutral-950">
                <div className="max-w-6xl mx-auto px-4">
                    <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
                        <div>
                            <h2 className={`${h2} text-white`}>Nuestro equipo</h2>
                            <p className="text-neutral-300 mt-4 max-w-xl leading-relaxed">
                                Las personas comprometidas que hacen posible nuestra labor educativa día a día.
                            </p>
                        </div>
                        <JornadaToggle dark value={jornada} onChange={setJornada} />
                    </div>

                    {loading ? (
                        <div role="status" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
                            <span className="sr-only">Cargando docentes…</span>
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div key={i} className="flex items-center gap-4 animate-pulse">
                                    <div className="w-16 h-16 rounded-xl bg-white/10" />
                                    <div className="h-4 w-36 rounded bg-white/10" />
                                </div>
                            ))}
                        </div>
                    ) : loadError ? (
                        <LoadError dark title="No pudimos cargar los docentes" onRetry={() => setReloadKey((k) => k + 1)} />
                    ) : teachers.length === 0 ? (
                        <p className="py-10 text-neutral-300">Todavía no hay docentes registrados en esta jornada.</p>
                    ) : (
                        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
                            {teachers.map((teacher) => (
                                <li key={teacher._id} className="flex items-center gap-4 min-w-0">
                                    {teacher.photo?.url ? (
                                        <img src={teacher.photo.url} alt="" loading="lazy" className="h-16 w-16 flex-shrink-0 rounded-xl object-cover" />
                                    ) : (
                                        <div aria-hidden="true" className="h-16 w-16 flex-shrink-0 rounded-xl bg-brand-900 flex items-center justify-center font-display text-brand-100 font-bold text-2xl">
                                            {teacher.name.charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                    <div className="min-w-0">
                                        <p className="font-display font-semibold text-white leading-snug break-words">{teacher.name}</p>
                                        {teacher.cargo && <p className="text-sm text-neutral-300 mt-0.5">{teacher.cargo}</p>}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>
        </MainLayout>
    );
}
