'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { carouselService } from '@/services/carouselService';
import PhotoStrip from '@/components/molecules/PhotoStrip';

/** Imágenes del carrusel del panel. Suelen ser carteles con texto: se ven completas, con su título y enlace debajo. */
export default function ImageCarousel() {
    const [photos, setPhotos] = useState([]);

    useEffect(() => {
        carouselService.getAll()
            .then(res => setPhotos(res.data || []))
            .catch(() => setPhotos([]));
    }, []);

    if (photos.length === 0) return null;

    return (
        <section aria-label="Carteles del colegio" className="bg-white">
            <div className="max-w-6xl mx-auto px-4 pt-14 md:pt-20">
            <PhotoStrip
                whole
                photos={photos}
                label="Carteles del colegio"
                heightClass="h-auto sm:h-64 lg:h-[276px]"
                renderCaption={({ title, subtitle, linkUrl, linkLabel }) => (title || subtitle || linkUrl) && (
                    <div className="py-4 max-w-[65ch]">
                        {title && <h2 className="text-xl font-bold text-neutral-900 text-balance">{title}</h2>}
                        {subtitle && <p className="mt-1 text-neutral-700">{subtitle}</p>}
                        {linkUrl && (
                            <Link href={linkUrl} className="inline-flex items-center min-h-11 font-semibold text-brand-800 underline underline-offset-4 decoration-2 decoration-brand-300 hover:decoration-brand-800">
                                {linkLabel || 'Ver más'}
                            </Link>
                        )}
                    </div>
                )}
            />
            </div>
        </section>
    );
}
