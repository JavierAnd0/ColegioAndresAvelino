'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { heroSlidesService } from '@/services/heroSlidesService';
import PhotoStrip from '@/components/molecules/PhotoStrip';

const PHOTO_HEIGHT = 'h-[44svh] min-h-64 md:h-[54svh] md:max-h-[620px]';

const facts = [
    { term: 'Grados', detail: 'Preescolar a quinto' },
    { term: 'Jornadas', detail: 'Mañana y tarde' },
    { term: 'Dirección', detail: 'KR 8 # 5-51, Rivera, Huila' },
];

export default function HeroSection() {
    const [photos, setPhotos] = useState([]);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        heroSlidesService.getAll()
            .then(res => setPhotos(res.data || []))
            .catch(() => setPhotos([]))
            .finally(() => setLoaded(true));
    }, []);

    return (
        <section>
            {/* Reserva el alto mientras cargan las fotos, para que la página no salte */}
            {!loaded && <div className={`bg-neutral-100 ${PHOTO_HEIGHT}`} />}
            {photos.length > 0 && (
                <PhotoStrip photos={photos} label="Fotos del colegio" heightClass={PHOTO_HEIGHT} priority />
            )}

            {/* Franja verde lisa, como el zócalo pintado de la escuela */}
            <div className="bg-brand-800 text-white">
                <div className="max-w-6xl mx-auto px-4 py-10 md:py-12 grid gap-8 md:grid-cols-[1fr_auto] md:gap-16 md:items-end">
                    <div>
                        <h1 className="font-bold tracking-[-0.035em] leading-[0.95] text-[clamp(3.25rem,9vw,6rem)] -ml-[0.04em]">
                            Sede Longas
                        </h1>
                        <p className="mt-4 text-lg md:text-xl text-balance">
                            Institución Educativa Misael Pastrana Borrero
                        </p>
                    </div>

                    <div>
                        <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
                            {facts.map(({ term, detail }) => (
                                <div key={term} className="contents">
                                    <dt className="text-brand-100">{term}</dt>
                                    <dd className="font-semibold">{detail}</dd>
                                </div>
                            ))}
                        </dl>
                        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                            <Link
                                href="/contacto"
                                className="inline-flex items-center min-h-12 px-6 bg-yellow-400 text-brand-900 font-bold hover:bg-white
                                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                            >
                                Escribir al colegio
                            </Link>
                            <Link
                                href="/calendario"
                                className="inline-flex items-center min-h-12 font-semibold underline underline-offset-4 decoration-2 decoration-brand-400 hover:decoration-white"
                            >
                                Ver el calendario
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
